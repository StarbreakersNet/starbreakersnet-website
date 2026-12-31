<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import AppRing from "@/components/AppRing.vue";
import LogoScene from "@/components/LogoScene.vue";
import SFlex from "@/components/c/sFlex.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import SP from "@/components/c/sP.vue";
import SH1 from "@/components/c/sH1.vue";
import type { LogoAnimation } from "@/types/LogoMotion";
import { SLOW_TURN } from "@/utils/logoGestures";
import { drawCornerComet } from "@/utils/logoScreens";

// Page entière aux couleurs de Starbreakers, la même dans les deux thèmes : un grand anneau et un message
const { title, description } = defineProps<{
  title: string;
  description: string;
}>();

const themeVars = useThemeVars();

/** Le quart de cercle visible depuis chaque coin de la page */
const COMETS: { corner: "top" | "bottom"; animation: LogoAnimation }[] = [
  {
    corner: "top",
    animation: {
      scene: drawCornerComet("top"),
      duration: SLOW_TURN,
      viewBox: "0 0 560 560",
    },
  },
  {
    corner: "bottom",
    animation: {
      scene: drawCornerComet("bottom"),
      duration: SLOW_TURN,
      viewBox: "-560 -560 560 560",
    },
  },
];
</script>

<template>
  <s-theme-provider class="brand-page" tag="main" theme="dark">
    <logo-scene
      v-for="{ corner, animation } in COMETS"
      :key="corner"
      :animation
      :class="['comet', corner]" />
    <app-ring ambient class="ring">
      <slot name="ring" />
    </app-ring>
    <s-flex :size="14" class="message" vertical>
      <s-h1 class="title">{{ title }}</s-h1>
      <s-p class="description">{{ description }}</s-p>
      <s-flex v-if="$slots.actions" :size="12" class="actions" wrap>
        <slot name="actions" />
      </s-flex>
    </s-flex>
  </s-theme-provider>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.brand-page {
  position: relative;
  height: 100dvh;
  min-height: 35rem;
  overflow: hidden;
  background: v-bind("themeVars.brandDeepColor");

  .comet {
    position: absolute;
    width: 56vmin;

    &.top {
      top: 0;
      left: 0;
    }

    &.bottom {
      right: 0;
      bottom: 0;
    }
  }

  .ring {
    --ring-size: min(66dvh, 44vw);

    position: absolute;
    top: 39dvh;
    left: 73vw;
    translate: -50% -50%;
    color: v-bind("themeVars.brandAccentColor");
    font-weight: 800;
    letter-spacing: -0.03em;
  }

  .message {
    position: absolute;
    bottom: 4rem;
    left: v-bind("themeVars.pageMargin");
    width: min(42vw, 47.5rem);
  }

  .title {
    font-size: min(5.2vw, 8.8dvh);
    line-height: 1;
  }

  .description {
    max-width: 30em;
    font-size: 1.1875rem;
    line-height: 1.45;
    text-wrap: pretty;
  }

  .actions {
    margin-top: 0.5rem;
  }

  @media (max-aspect-ratio: 1/1) {
    .ring {
      --ring-size: min(76vw, 46dvh);

      top: 34dvh;
      left: 50%;
    }

    .message {
      width: min(80vw, 40rem);
    }
  }

  @media (max-width: variables.$sn-phone) {
    .message {
      right: v-bind("themeVars.pageMargin");
      width: auto;
    }

    .title {
      font-size: min(11vw, 8dvh);
    }

    .description {
      font-size: 1.0625rem;
    }
  }
}
</style>
