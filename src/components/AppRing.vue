<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { shallowRef, useTemplateRef, watch } from "vue";
import LogoScene from "@/components/LogoScene.vue";
import type { LogoAnimation, RingMotion } from "@/types/LogoMotion";
import {
  FAST_TURN,
  ringArrives,
  ringBeats,
  ringHalfTurns,
  ringLeaves,
  ringRefuses,
  ringStops,
  ringTurns,
  ringWaits,
  SLOW_TURN,
} from "@/utils/logoGestures";
import { joinTracks } from "@/utils/logoMotion";
import { drawRing } from "@/utils/logoScene";

const {
  loading = false,
  ambient = false,
  leaving = false,
  subject,
  successes = 0,
  refusals = 0,
} = defineProps<{
  /** Tourne sans s'arrêter, pendant un chargement */
  loading?: boolean;
  /** Tourne très lentement une fois arrivé, pour une page qui reste affichée */
  ambient?: boolean;
  /** Efface son tracé, à la fin d'un chargement */
  leaving?: boolean;
  /** Ce que l'anneau entoure : il fait un demi-tour quand cette valeur change */
  subject?: string;
  /** Nombre de réussites : il bat quand il augmente */
  successes?: number;
  /** Nombre de refus : il fait non quand il augmente */
  refusals?: number;
}>();

const emit = defineEmits<{
  /** Le tracé est effacé */
  left: [];
}>();

const VIEW_BOX = "-416 -416 832 832";
const LEAVING_PACE = 0.6;

const themeVars = useThemeVars();

const sceneRef = useTemplateRef<InstanceType<typeof LogoScene>>("sceneRef");

function animate(motion: RingMotion, duration: number, once = true): LogoAnimation {
  return { scene: drawRing(motion), duration, once, viewBox: VIEW_BOX };
}

const animation = shallowRef(
  loading ? animate(ringTurns(), FAST_TURN, false) : animate(ringArrives(), 1.7)
);
const plays = shallowRef(0);

function play(next: LogoAnimation) {
  animation.value = next;
  plays.value++;
}

function refuse(from: number) {
  const stop = from ? ringStops(from).ring : undefined;

  play(
    animate(
      { ring: joinTracks(stop ?? {}, ringRefuses(stop ? 0.5 : 0).ring ?? {}) },
      stop ? 1.45 : 0.95
    )
  );
}

watch(
  [() => loading, () => leaving, () => subject, () => successes, () => refusals],
  (
    [isLoading, isGone, newSubject, newSuccesses, newRefusals],
    [, , oldSubject, oldSuccesses, oldRefusals]
  ) => {
    // À 180 degrés, l'anneau a la même allure qu'au départ
    const from = (sceneRef.value?.getAngle() ?? 0) % 180;
    const beat = newSuccesses > oldSuccesses ? ringBeats(0.4).ring : undefined;

    if (isGone) {
      play(
        animate(
          { ...ringLeaves(0, LEAVING_PACE), ring: { rotate: [[0, from]] } },
          1.03 * LEAVING_PACE
        )
      );
    } else if (isLoading) {
      play(animate(ringTurns(), FAST_TURN, false));
    } else if (newRefusals > oldRefusals) {
      refuse(from);
    } else if (newSubject !== oldSubject || beat) {
      play(animate({ ring: { ...ringHalfTurns(0, from).ring, ...beat } }, 1.3));
    } else {
      play(animate(ringStops(from), 0.5));
    }
  }
);

function handleFinished() {
  if (leaving) {
    emit("left");
  } else if (ambient) {
    play(animate(ringWaits(), SLOW_TURN, false));
  }
}
</script>

<template>
  <div :class="{ leaving }" class="app-ring">
    <logo-scene :key="plays" ref="sceneRef" :animation class="ring" @finished="handleFinished()" />
    <div class="subject">
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.app-ring {
  --ring-size: 12.25rem;
  --ring-color: v-bind("themeVars.brandAccentColor");

  position: relative;
  flex: none;
  width: var(--ring-size);
  height: var(--ring-size);

  > .ring {
    --scene-accent: var(--ring-color);

    height: 100%;
    overflow: visible;
  }

  .subject {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: calc(var(--ring-size) * 0.4);
    line-height: 1;
  }

  &.leaving .subject {
    scale: 0.4;
    opacity: 0;
    transition:
      scale 0.25s cubic-bezier(0.5, 0, 0.9, 0.5),
      opacity 0.12s linear 0.13s;
  }
}
</style>
