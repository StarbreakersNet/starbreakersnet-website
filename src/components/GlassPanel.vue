<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import type { GlassThickness } from "@/types/GlassThickness";

// Le verre de la charte : plus il y a de texte à lire dessus, plus il est couvrant
const { thickness, tag = "div" } = defineProps<{
  thickness: GlassThickness;
  tag?: string;
}>();

const themeVars = useThemeVars();
</script>

<template>
  <component :is="tag" :class="thickness" class="glass-panel">
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.glass-panel {
  box-shadow: v-bind("themeVars.boxShadowGlass");

  &.thin {
    background: light-dark(rgb(255 255 255 / 0.32), rgb(255 255 255 / 0.1));
    backdrop-filter: blur(6px) saturate(1.15);
  }

  &.medium {
    background: light-dark(rgb(255 252 250 / 0.86), rgb(14 11 13 / 0.6));
    backdrop-filter: blur(20px) saturate(1.3);
  }

  &.thick {
    color: v-bind("themeVars.textColor1");
    background: v-bind("themeVars.modalColor");
    backdrop-filter: blur(30px) saturate(1.4);
  }

  &.dense {
    color: v-bind("themeVars.textColor1");
    background: color-mix(
      in srgb,
      v-bind("themeVars.modalColor") 60%,
      v-bind("themeVars.bodyColor")
    );
  }

  &:not(.thin) {
    @media (prefers-reduced-transparency: reduce) {
      background: v-bind("themeVars.popoverColor");
    }

    @media (prefers-contrast: more) {
      outline: 1.5px solid v-bind("themeVars.borderColor");
    }
  }
}
</style>
