<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { ref, watch } from "vue";
import {
  RING_LINES,
  RING_LINES_OFFSET,
  RING_SCALE,
  RING_STAR,
  RING_STARS,
  RING_VIEW_BOX,
} from "@/models/LogoShape";

const { loading = false, subject } = defineProps<{
  /** Tourne sans s'arrêter, pendant un chargement */
  loading?: boolean;
  /** Ce que l'anneau entoure : il fait un demi-tour quand cette valeur change */
  subject?: string;
}>();

const themeVars = useThemeVars();

const turns = ref(0);

watch(
  () => subject,
  () => {
    turns.value++;
  }
);
</script>

<template>
  <div :class="{ loading }" class="app-ring">
    <svg :key="turns" :viewBox="RING_VIEW_BOX" class="ring">
      <g class="lines">
        <g :transform="`scale(${RING_SCALE})`">
          <path :d="RING_LINES" :transform="RING_LINES_OFFSET" />
          <g v-for="{ x, y } in RING_STARS" :key="x" :transform="`translate(${x} ${y})`">
            <path :d="RING_STAR" class="star" />
          </g>
        </g>
      </g>
    </svg>
    <div class="subject">
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-ring {
  --ring-size: 12.25rem;
  --ring-color: v-bind("themeVars.brandAccentColor");

  position: relative;
  flex: none;
  width: var(--ring-size);
  height: var(--ring-size);

  .ring {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    fill: var(--ring-color);
  }

  .lines,
  .star {
    transform-origin: 0 0;
  }

  .lines {
    animation: ring-turn 1.3s variables.$sn-ring-timing;
  }

  // Les étoiles tournent en sens inverse pour rester droites
  .star {
    animation: ring-turn-back 1.3s variables.$sn-ring-timing;
  }

  .subject {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: calc(var(--ring-size) * 0.4);
    line-height: 1;
  }

  &.loading {
    .lines {
      animation: ring-spin 1.3s linear infinite;
    }

    .star {
      animation: ring-spin-back 1.3s linear infinite;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .lines,
    .star {
      animation: none !important;
    }
  }
}

@keyframes ring-turn {
  from {
    transform: rotate(-190deg);
  }
}

@keyframes ring-turn-back {
  from {
    transform: rotate(190deg);
  }
}

@keyframes ring-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes ring-spin-back {
  to {
    transform: rotate(-360deg);
  }
}
</style>
