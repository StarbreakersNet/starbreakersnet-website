<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, useTemplateRef } from "vue";
import { RouterLink } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import { useTilt } from "@/composables/useTilt";
import type { AppItem } from "@/models/AppItem";

const {
  app,
  aimed = false,
  showName = false,
} = defineProps<{
  app: AppItem;
  /** Garde l'état visé même sans la souris, tant que la diapo de l'app est affichée */
  aimed?: boolean;
  /** Sur ordinateur, écrit le nom sous la tuile visée. Sur téléphone, il y est toujours */
  showName?: boolean;
}>();

const themeVars = useThemeVars();

const tileRef = useTemplateRef<HTMLElement>("tileRef");

const { tilt, release } = useTilt(tileRef);

const link = computed(() =>
  app.routeName
    ? { to: { name: app.routeName } }
    : { href: app.externalLink, target: "_blank", rel: "noopener" }
);
</script>

<template>
  <component
    :is="app.routeName ? RouterLink : 'a'"
    :class="{ aimed, 'with-name': showName }"
    :data-app="app.id"
    :style="{ '--tile-color': app.color, '--tile-highlight': app.highlight }"
    class="app-tile"
    v-bind="link"
    @pointerleave="release()"
    @pointermove="tilt($event)">
    <span ref="tileRef" class="tile">
      <app-icon :app="app" class="shape" />
      <app-icon :app="app" class="icon" />
      <span class="reflection" />
    </span>
    <span class="name">{{ app.name }}</span>
  </component>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-tile {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 5 / 3;
  border-radius: 1.25rem;
  color: inherit;
  perspective: 47.5rem;
  // Les icônes et leurs mouvements suivent la largeur de la tuile (cqw)
  container-type: inline-size;
  outline: none;

  .tile {
    --x: var(--tilt-x, 0);
    --y: var(--tilt-y, 0);

    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    background: linear-gradient(155deg, var(--tile-highlight), var(--tile-color) 62%);
    transform: translate(calc(var(--x) * 3.3cqw), calc(var(--y) * 3.3cqw))
      rotateX(calc(var(--y) * 4.5deg)) rotateY(calc(var(--x) * -4.5deg));
    transition:
      scale 0.4s v-bind("themeVars.cubicBezierEaseOut"),
      box-shadow 0.4s v-bind("themeVars.cubicBezierEaseOut");
  }

  .shape {
    position: absolute;
    top: -24%;
    right: -14%;
    font-size: 88.8cqw;
    opacity: 0.11;
  }

  .icon {
    position: absolute;
    inset: 0;
    margin: auto;
    font-size: 38cqw;

    :deep(.level) {
      transform: translate(
        calc(var(--x) * var(--depth) * -0.36cqw),
        calc(var(--y) * var(--depth) * -0.36cqw)
      );
      transition: scale 0.4s v-bind("themeVars.cubicBezierEaseOut");
      filter: drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.28));
    }

    :deep(.level-1) {
      --depth: 1;
    }

    :deep(.level-2) {
      --depth: 2;
    }

    :deep(.level-3) {
      --depth: 3;
    }
  }

  .reflection {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    box-shadow:
      inset 0 1.5px 1px -0.5px rgb(255 255 255 / 0.55),
      inset 0 -1px 1px -0.5px rgb(255 255 255 / 0.18);

    &::before {
      content: "";
      position: absolute;
      top: -65cqw;
      left: -8cqw;
      width: 116cqw;
      height: 116cqw;
      background: radial-gradient(
        closest-side,
        rgb(255 255 255 / 0.2),
        rgb(255 255 255 / 0.13) 50%,
        transparent
      );
      opacity: 0;
      transform: translate(calc(var(--x) * 93cqw), calc(var(--y) * 67cqw));
      transition: opacity 0.4s;
    }
  }

  .name {
    position: absolute;
    top: calc(100% + 1.25rem);
    right: 0;
    left: 0;
    font-size: 1.125rem;
    font-weight: 500;
    line-height: 1.3;
    text-align: center;
    opacity: 0;
    transition: opacity 0.4s v-bind("themeVars.cubicBezierEaseOut");
    // Sinon, passer la souris sous la tuile la viserait
    pointer-events: none;
  }

  &:is(:hover, :focus-visible, .aimed) {
    z-index: 2;

    .tile {
      scale: 1.13;
      box-shadow: 0 16cqw 26cqw rgb(0 0 0 / 0.5);
    }

    .icon :deep(.level) {
      scale: calc(1 + var(--depth) * 0.024);
    }

    .reflection::before {
      opacity: 1;
    }
  }

  &.with-name:is(:hover, :focus-visible) .name {
    opacity: 1;
  }

  &:focus-visible .tile {
    outline: 3px solid #fff;
    outline-offset: 3px;
  }

  &:active .tile {
    scale: 1.05;
    transition-duration: 0.12s;
  }

  // Téléphone : une icône carrée, le nom en dessous
  @media (max-width: variables.$sn-phone) {
    height: 5.625rem;
    aspect-ratio: auto;

    .tile {
      inset: 0 0 auto;
      width: min(3.75rem, 94cqw);
      height: auto;
      aspect-ratio: 1;
      margin-inline: auto;
      border-radius: 1.125rem;
    }

    &:is(:hover, :focus-visible, .aimed) .tile {
      scale: 1;
      box-shadow: none;
    }

    .shape {
      display: none;
    }

    .icon {
      font-size: min(2.5rem, 62cqw);
    }

    .name {
      top: 4.0625rem;
      font-size: 0.875rem;
      font-weight: 700;
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .tile,
    .name,
    .icon :deep(.level),
    .reflection::before {
      transition: none;
    }
  }
}
</style>
