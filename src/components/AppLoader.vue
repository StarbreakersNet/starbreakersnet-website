<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { onMounted, shallowRef, useTemplateRef, watch } from "vue";
import LogoScene from "@/components/LogoScene.vue";
import type { LogoAnimation, LogoMotion } from "@/types/LogoMotion";
import {
  FAST_TURN,
  logoArrives,
  logoOpens,
  OPENING_DURATION,
  OPENING_START,
  raysLeave,
  ringLeaves,
  ringTurns,
  starLeaves,
} from "@/utils/logoGestures";
import { drawLogo } from "@/utils/logoScene";
import {
  getSplashTime,
  hasOpenedSite,
  rememberSiteOpened,
  removeSplash,
} from "@/utils/siteOpening";

// Le logo arrive, tourne tant que le site n'est pas prêt, puis le trait de l'étoile ouvre l'écran.
// Quand on recharge la page, un simple chargement, pour ne pas faire attendre.
// index.html montre le même logo avant que le script soit chargé : l'animation en reprend le cours
const { ready = false } = defineProps<{
  ready?: boolean;
}>();

const emit = defineEmits<{
  /** Le site est visible, plus rien ne le couvre */
  opened: [];
}>();

type Phase = "arriving" | "waiting" | "opening" | "leaving";

const ARRIVING_PACE = 0.6;
const ARRIVING_DURATION = 1.7 * ARRIVING_PACE;
const LEAVING_PACE = 0.5;

const themeVars = useThemeVars();

const logoRef = useTemplateRef<InstanceType<typeof LogoScene>>("logoRef");

const isReload = hasOpenedSite();
const splashTime = getSplashTime();
const turningTime = isReload ? splashTime : splashTime - ARRIVING_DURATION;
const isTurning = isReload || turningTime >= 0;

const phase = shallowRef<Phase>(isTurning ? "waiting" : "arriving");
const animation = shallowRef(
  isTurning
    ? animate(ringTurns(), FAST_TURN, false)
    : animate(logoArrives(0, ARRIVING_PACE), ARRIVING_DURATION)
);
const start = shallowRef(isTurning ? turningTime % FAST_TURN : splashTime);

function animate(motion: LogoMotion, duration: number, once = true): LogoAnimation {
  return { scene: drawLogo(motion), duration, once, viewBox: "-512 -512 1024 1024" };
}

function play(next: Phase, nextAnimation: LogoAnimation) {
  phase.value = next;
  start.value = 0;
  animation.value = nextAnimation;
}

/** Le trait doit dépasser l'écran en haut et en bas, quelle que soit la taille du logo */
function getReach() {
  const height = logoRef.value?.$el.getBoundingClientRect().height;

  return height ? (1.15 * window.innerHeight) / height : undefined;
}

function leave() {
  const from = (logoRef.value?.getAngle() ?? 0) % 180;

  if (isReload) {
    const motion = {
      ...ringLeaves(0, LEAVING_PACE),
      rays: raysLeave(0, LEAVING_PACE),
      star: starLeaves(0, LEAVING_PACE),
    };

    play("leaving", animate({ ...motion, ring: { rotate: [[0, from]] } }, 1.03 * LEAVING_PACE));
  } else {
    play(
      "opening",
      animate(logoOpens(0, { from, reach: getReach() }), OPENING_START + OPENING_DURATION)
    );
  }
}

function handleFinished() {
  if (phase.value === "arriving") {
    play("waiting", animate(ringTurns(), FAST_TURN, false));

    if (ready) {
      leave();
    }
  } else {
    rememberSiteOpened();
    emit("opened");
  }
}

watch(
  () => ready,
  isReady => {
    if (isReady && phase.value === "waiting") {
      leave();
    }
  }
);

onMounted(removeSplash);
</script>

<template>
  <div :class="['app-loader', phase]">
    <div class="shutter left" />
    <div class="shutter right" />
    <logo-scene
      :key="phase"
      ref="logoRef"
      :animation
      :start
      class="logo"
      @finished="handleFinished()" />
  </div>
</template>

<style lang="scss" scoped>
.app-loader {
  --opening-start: v-bind("`${OPENING_START}s`");
  --opening-duration: v-bind("`${OPENING_DURATION}s`");

  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  overflow: clip;

  > .logo {
    --scene-accent: v-bind("themeVars.brandAccentColor");

    position: relative;
    width: min(47dvh, 62vw);
    overflow: visible;
  }

  .shutter {
    position: absolute;
    top: 0;
    bottom: 0;
    // Un pixel de plus, pour ne pas laisser de fente entre les deux moitiés
    width: calc(50% + 1px);
    background: v-bind("themeVars.bodyColor");

    &::after {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 0.25rem;
      background: v-bind("themeVars.brandAccentColor");
      opacity: 0;
      content: "";
    }
  }

  .left {
    left: 0;

    &::after {
      right: 0;
    }
  }

  .right {
    right: 0;

    &::after {
      left: 0;
    }
  }

  &.opening,
  &.leaving {
    pointer-events: none;
  }

  &.opening {
    .shutter {
      animation: shutter-open var(--opening-duration) cubic-bezier(0.65, 0, 0.35, 1)
        var(--opening-start) forwards;

      &::after {
        animation: shutter-edge var(--opening-duration) var(--opening-start);
      }
    }

    .left {
      --shutter-side: -1;
    }
  }

  &.leaving .shutter {
    opacity: 0;
    transition: opacity 0.5s ease;
  }
}

@keyframes shutter-open {
  to {
    translate: calc(var(--shutter-side, 1) * 102%) 0;
  }
}

@keyframes shutter-edge {
  0%,
  55% {
    opacity: 1;
  }
}
</style>
