<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import SP from "@/components/c/sP.vue";
import SH1 from "@/components/c/sH1.vue";
import SH2 from "@/components/c/sH2.vue";
import type { ThemeColors } from "@/assets/themes/naive.common";
import type { SlideLayout } from "@/types/SlideLayout";

// Une diapo de l'accueil : son image, ses dégradés et son texte. Elle se place au-dessus du menu
// grâce à --slide-bottom, que donne HomeView.
const {
  colors,
  heading = "h2",
  narrow = false,
} = defineProps<{
  title: string;
  description: string;
  layout: SlideLayout;
  /** Aplat de la diapo (`bodyColor`) et couleurs de son bouton principal */
  colors: Partial<ThemeColors>;
  heading?: "h1" | "h2";
  /** Resserre le texte pour laisser la place au sujet */
  narrow?: boolean;
}>();

const emit = defineEmits<{
  textEntered: [];
  textLeft: [];
}>();

const themeVars = useThemeVars();

const HEADINGS = { h1: SH1, h2: SH2 };
</script>

<template>
  <s-theme-provider
    :class="[layout, { narrow }]"
    :colors
    class="slide-panel"
    tag="section"
    theme="dark">
    <slot name="background" />
    <div class="side-shade" />
    <slot name="subject" />
    <div class="bottom-shade" />
    <div class="text" @pointerenter="emit('textEntered')" @pointerleave="emit('textLeft')">
      <div class="words">
        <component :is="HEADINGS[heading]" class="title moving">{{ title }}</component>
        <s-p class="description moving">{{ description }}</s-p>
      </div>
      <div class="actions moving">
        <slot name="actions" />
      </div>
    </div>
  </s-theme-provider>
</template>

<style lang="scss" scoped>
@use "sass:list";
@use "@/assets/variables";

// Dégradé de l'aplat vers l'image ; chaque étape donne son opacité puis sa position, en %
@function shade($angle, $steps) {
  $stops: ();

  @each $opacity, $position in $steps {
    $stops: list.append(
      $stops,
      color-mix(in srgb, v-bind("colors.bodyColor") $opacity * 1%, transparent) $position * 1%,
      $separator: comma
    );
  }

  @return linear-gradient($angle, $stops);
}

$side: (100 0, 100 16, 90 26, 62 38, 28 50, 8 60, 0 68);
$bottom: (100 0, 86 10, 46 24, 12 38, 0 48);
$bottom-banner: (100 0, 96 16, 84 30, 48 42, 14 54, 0 64);
$bottom-center: (100 0, 98 26, 90 38, 62 50, 24 64, 0 78);
$bottom-portrait: (88 0, 82 26, 72 38, 34 50, 0 64);
$bottom-phone: (88 0, 84 30, 74 58, 46 69, 0 82);
$bottom-short: (88 0, 84 40, 74 68, 46 80, 0 94);

.slide-panel {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: v-bind("colors.bodyColor");

  .side-shade,
  .bottom-shade {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .bottom-shade {
    background: shade(0deg, $bottom);
  }

  .text {
    // Le texte ne suit pas la souris : sans valeur à hériter, ses styles ne sont pas recalculés à chaque image
    --parallax-x: initial;
    --parallax-y: initial;

    position: absolute;
    bottom: var(--slide-bottom);
    left: var(--slide-margin);
    display: flex;
    flex-direction: column;
    gap: 1rem;
    transition: bottom 0.6s v-bind("themeVars.cubicBezierEaseOut");
  }

  .words {
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }

  .title {
    font-size: min(5.2vw, 8.8svh);
    line-height: 1;
  }

  .description {
    max-width: 30em;
    font-size: 1.1875rem;
    line-height: 1.45;
    text-wrap: pretty;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 0.375rem;
  }

  &:is(.left, .right) .text {
    width: min(42vw, 47.5rem);
  }

  &.narrow .text {
    width: min(42vw, 47.5rem, 48vw - var(--slide-margin));
  }

  &.left .side-shade {
    background: shade(90deg, $side);
  }

  &.right {
    .side-shade {
      background: shade(270deg, $side);
    }

    .text {
      right: var(--slide-margin);
      left: auto;
      align-items: flex-end;
      text-align: right;
    }

    .words {
      align-items: flex-end;
    }

    .actions {
      justify-content: flex-end;
    }
  }

  &.banner {
    .bottom-shade {
      background: shade(0deg, $bottom-banner);
    }

    .text {
      right: var(--slide-margin);
      flex-direction: row;
      gap: 2.5rem;
      align-items: flex-end;
      justify-content: space-between;
    }

    .words {
      gap: 0.375rem;
    }

    .title {
      font-size: min(3.4vw, 5.6svh);
      line-height: 1.08;
    }

    .description {
      max-width: 44em;
      font-size: 1.125rem;
    }

    .actions {
      flex-wrap: nowrap;
      margin: 0;
    }
  }

  &.center {
    .bottom-shade {
      background: shade(0deg, $bottom-center);
    }

    .text {
      bottom: calc(var(--slide-bottom) + 0.875rem);
      left: calc(50vw - min(40vw, 26.875rem));
      align-items: center;
      width: min(80vw, 53.75rem);
      text-align: center;
    }

    .words {
      gap: 0.5rem;
      align-items: center;
    }

    .title {
      font-size: min(5vw, 8.2svh);
      line-height: 1.04;
    }

    .actions {
      justify-content: center;
    }
  }

  @media (max-aspect-ratio: 1 / 1) {
    &:is(.left, .right, .center, .banner) .bottom-shade {
      background: shade(0deg, $bottom-portrait);
    }

    &:is(.left, .right) .side-shade {
      background: none;
    }

    &:is(.left, .right, .narrow) .text {
      width: min(80vw, 40rem);
    }
  }

  @media (max-width: variables.$sn-phone) {
    &:is(.left, .right, .banner) .bottom-shade {
      background: shade(0deg, $bottom-phone);
    }

    &:is(.left, .right, .center, .banner) {
      .text {
        right: var(--slide-margin);
        bottom: var(--slide-bottom);
        left: var(--slide-margin);
        flex-direction: column;
        gap: 0.625rem;
        width: auto;
      }

      .title {
        font-size: min(11vw, 8svh);
      }

      .description {
        font-size: 1.0625rem;
      }

      .actions {
        flex-wrap: wrap;
        margin-top: 0.375rem;
      }
    }

    &.banner {
      .text {
        align-items: flex-start;
      }

      .title {
        font-size: min(9.4vw, 7svh);
      }
    }
  }

  @media (max-width: variables.$sn-phone) and (max-height: 700px) {
    &:is(.left, .right, .banner) .bottom-shade {
      background: shade(0deg, $bottom-short);
    }
  }

  // Téléphone couché : le titre et les boutons d'abord
  @media (max-height: 480px) {
    .description {
      display: none;
    }
  }
}
</style>
