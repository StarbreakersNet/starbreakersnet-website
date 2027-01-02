<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, onMounted, ref, shallowRef, useTemplateRef, watch } from "vue";
import BetaGate from "@/components/BetaGate.vue";
import LogoScene from "@/components/LogoScene.vue";
import type { LogoAnimation, LogoMotion } from "@/types/LogoMotion";
import {
  FAST_TURN,
  logoArrives,
  logoOpens,
  logoWaits,
  OPENING_DURATION,
  OPENING_START,
  raysLeave,
  ringLeaves,
  ringRefuses,
  ringStops,
  ringTurns,
  SLOW_TURN,
  starLeaves,
} from "@/utils/logoGestures";
import { joinTracks } from "@/utils/logoMotion";
import { drawLogo } from "@/utils/logoScene";
import {
  getSplashTime,
  hasOpenedSite,
  rememberSiteOpened,
  removeSplash,
} from "@/utils/siteOpening";

const { ready = false, locked = false } = defineProps<{
  ready?: boolean;
  /** Attend le mot de passe de la beta */
  locked?: boolean;
}>();

const emit = defineEmits<{
  opened: [];
}>();

type Phase = "arriving" | "waiting" | "stopping" | "locked" | "refusing" | "opening" | "leaving";

const ARRIVING_PACE = 0.6;
const ARRIVING_DURATION = 1.7 * ARRIVING_PACE;
const LEAVING_PACE = 0.5;
const RELOAD_LOGO_DELAY = 0.3;
const STOPPING_DURATION = 0.5;
const REFUSING_DURATION = 0.95;

const themeVars = useThemeVars();

const stageRef = useTemplateRef<HTMLElement>("stageRef");
const logoRef = useTemplateRef<InstanceType<typeof LogoScene>>("logoRef");

const isReload = hasOpenedSite();
// index.html montre déjà ce logo : on reprend son animation où elle en est
const splashTime = getSplashTime();
const turningTime = isReload ? splashTime : splashTime - ARRIVING_DURATION;
const isTurning = isReload || turningTime >= 0;

const phase = shallowRef<Phase>(isTurning ? "waiting" : "arriving");
const animation = shallowRef(
  isTurning
    ? animate(ringTurns(), FAST_TURN, false)
    : animate(logoArrives(0, ARRIVING_PACE), ARRIVING_DURATION)
);
const isLogoSkipped = ref(false);
const start = shallowRef(isTurning ? turningTime % FAST_TURN : splashTime);

const isGateShown = computed(() => locked && phase.value !== "arriving");

function animate(motion: LogoMotion, duration: number, once = true): LogoAnimation {
  return { scene: drawLogo(motion), duration, once, viewBox: "-512 -512 1024 1024" };
}

function play(next: Phase, nextAnimation: LogoAnimation, from = 0) {
  phase.value = next;
  start.value = from;
  animation.value = nextAnimation;
}

function getAngle() {
  return logoRef.value?.getAngle() ?? 0;
}

function turn() {
  play("waiting", animate(ringTurns(), FAST_TURN, false), ((getAngle() % 360) / 360) * FAST_TURN);
}

function stop() {
  play("stopping", animate(ringStops(getAngle() % 180), STOPPING_DURATION));
}

function refuse() {
  const ring = joinTracks(
    ringStops(getAngle() % 180).ring ?? {},
    ringRefuses(STOPPING_DURATION).ring ?? {}
  );

  play("refusing", animate({ ring }, STOPPING_DURATION + REFUSING_DURATION));
}

function getReach() {
  const height = logoRef.value?.$el.getBoundingClientRect().height;

  return height ? (1.15 * window.innerHeight) / height : undefined;
}

function leave() {
  const from = getAngle() % 180;

  if (isReload) {
    isLogoSkipped.value =
      stageRef.value !== null && getComputedStyle(stageRef.value).opacity === "0";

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

function proceed() {
  if (ready) {
    leave();
  } else if (locked) {
    stop();
  }
}

function handleFinished() {
  if (phase.value === "arriving") {
    play("waiting", animate(ringTurns(), FAST_TURN, false));
    proceed();
  } else if (phase.value === "stopping" || phase.value === "refusing") {
    play("locked", animate(logoWaits(), SLOW_TURN, false));
  } else {
    rememberSiteOpened();
    emit("opened");
  }
}

watch([() => ready, () => locked], () => {
  if (phase.value === "waiting") {
    proceed();
  }
});

onMounted(removeSplash);
</script>

<template>
  <div :class="['app-loader', phase, { reload: isReload, gated: isGateShown }]">
    <div class="shutter left" />
    <div class="shutter right" />
    <div ref="stageRef" :class="{ skipped: isLogoSkipped }" class="stage">
      <logo-scene
        :key="phase"
        ref="logoRef"
        :animation
        :start
        class="logo"
        @finished="handleFinished()" />
    </div>
    <transition name="gate">
      <beta-gate v-if="isGateShown" class="gate" @refused="refuse()" @submitted="turn()" />
    </transition>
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

  .stage {
    position: relative;
    transition:
      translate 0.7s v-bind("themeVars.cubicBezierEaseInOut"),
      scale 0.7s v-bind("themeVars.cubicBezierEaseInOut");

    &.skipped {
      visibility: hidden;
    }
  }

  &.reload .stage {
    animation: logo-appear 0.2s v-bind("`${RELOAD_LOGO_DELAY - splashTime}s`") both;
  }

  .logo {
    --scene-accent: v-bind("themeVars.brandAccentColor");

    width: min(47dvh, 62vw);
    overflow: visible;
  }

  &.gated .stage {
    translate: 0 -17dvh;
    scale: 0.75;
  }

  .gate {
    position: absolute;
    top: 56dvh;
    transition:
      translate 0.5s v-bind("themeVars.cubicBezierEaseInOut"),
      opacity 0.3s ease;
  }

  .gate-enter-active {
    transition-delay: 0.25s;
  }

  .gate-enter-from,
  .gate-leave-to {
    opacity: 0;
    translate: 0 2rem;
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

@keyframes logo-appear {
  from {
    opacity: 0;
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
