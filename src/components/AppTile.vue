<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, useTemplateRef } from "vue";
import { RouterLink } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import { useTilt } from "@/composables/useTilt";
import type { AppItem } from "@/models/AppItem";

const { app, aimed = false } = defineProps<{
  app: AppItem;
  /** Garde l'état visé même sans la souris, tant que la diapo de l'app est affichée */
  aimed?: boolean;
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
    :class="{ aimed }"
    :data-app="app.id"
    :style="{ '--tile-color': app.color, '--tile-highlight': app.highlight }"
    class="app-tile"
    v-bind="link"
    @pointerleave="release()"
    @pointermove="tilt($event)">
    <span ref="tileRef" class="tile">
      <span class="background" />
      <app-icon :app="app" class="shape" />
      <span class="front">
        <app-icon :app="app" class="icon" />
        <span class="name">{{ app.name }}</span>
      </span>
      <span class="reflection" />
    </span>
    <span class="name-below">{{ app.name }}</span>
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
  // Les textes et les icônes suivent la largeur de la tuile (cqw)
  container-type: inline-size;
  outline: none;

  .tile {
    --x: var(--tilt-x, 0);
    --y: var(--tilt-y, 0);

    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    background: var(--tile-color);
    transform: translate3d(calc(var(--x) * 0.4375rem), calc(var(--y) * 0.375rem), 0)
      rotateX(calc(var(--y) * -9deg)) rotateY(calc(var(--x) * 11deg));
    transition:
      scale 0.4s v-bind("themeVars.cubicBezierEaseOut"),
      box-shadow 0.4s v-bind("themeVars.cubicBezierEaseOut");

    > * {
      position: absolute;
      inset: 0;
    }
  }

  .background {
    inset: -12% !important;
    background: linear-gradient(155deg, var(--tile-highlight), var(--tile-color) 62%);
    transform: translate(calc(var(--x) * -0.75rem), calc(var(--y) * -0.5625rem));
  }

  .shape {
    inset: -24% -14% auto auto !important;
    font-size: 88.8cqw;
    opacity: 0.11;
    transform: translate(calc(var(--x) * -0.3125rem), calc(var(--y) * -0.25rem));
  }

  .front {
    color: #fff;
    display: grid;
    place-items: center;
    font-size: max(0.875rem, 7.8cqw);
    font-weight: 800;
    line-height: 1.2;
    letter-spacing: -0.01em;
  }

  .name {
    position: absolute;
    bottom: 5cqw;
    opacity: 0;
    transform: translate(calc(var(--x) * 2.2cqw), calc(var(--y) * 1.8cqw));
    transition: opacity 0.4s v-bind("themeVars.cubicBezierEaseOut");
  }

  .icon {
    font-size: 38cqw;
    transition: translate 0.4s v-bind("themeVars.cubicBezierEaseOut");

    :deep(.level) {
      transform: translate(
        calc(var(--x) * var(--depth) * 2.6cqw),
        calc(var(--y) * var(--depth) * 1.9cqw)
      );
      transition:
        scale 0.4s v-bind("themeVars.cubicBezierEaseOut"),
        filter 0.4s v-bind("themeVars.cubicBezierEaseOut");
      filter: drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.28));
    }

    :deep(.level-1) {
      --depth: 1.5;
    }

    :deep(.level-2) {
      --depth: 2;
    }

    :deep(.level-3) {
      --depth: 2.5;
    }
  }

  .reflection {
    overflow: hidden;
    border-radius: inherit;
    box-shadow:
      inset 0 1.5px 1px -0.5px rgb(255 255 255 / 0.55),
      inset 0 -1px 1px -0.5px rgb(255 255 255 / 0.18);

    &::before {
      content: "";
      position: absolute;
      inset: -60%;
      background: radial-gradient(
        closest-side,
        rgb(255 255 255 / 0.42),
        rgb(255 255 255 / 0.12) 45%,
        transparent
      );
      opacity: 0;
      transform: translate(calc(var(--x) * 34%), calc(-32% + var(--y) * 26%));
      transition: opacity 0.4s;
    }
  }

  .name-below {
    display: none;
  }

  &:is(:hover, :focus-visible, .aimed) {
    z-index: 2;

    .tile {
      scale: 1.13;
      box-shadow: calc(var(--x) * -10px) calc(26px - var(--y) * 8px) 40px -6px rgb(0 0 0 / 0.5);
    }

    .icon {
      translate: 0 -4.5cqw;
    }

    .name {
      opacity: 1;
    }

    .icon :deep(.level) {
      scale: calc(1 + var(--depth) * 0.03);
      filter: drop-shadow(0 calc(var(--depth) * 1.4px) calc(var(--depth) * 2px) rgb(0 0 0 / 0.34));
    }

    .reflection::before {
      opacity: 1;
    }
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

    .shape,
    .name {
      display: none;
    }

    .icon {
      font-size: min(2.5rem, 62cqw);
      translate: none;
    }

    .name-below {
      position: absolute;
      top: 4.0625rem;
      right: 0;
      left: 0;
      display: block;
      font-size: 0.875rem;
      font-weight: 700;
      line-height: 1.3;
      text-align: center;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .tile,
    .name,
    .icon,
    .icon :deep(.level),
    .reflection::before {
      transition: none;
    }
  }
}
</style>
