<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import type { GlassThickness } from "@/types/GlassThickness";

// Le verre de la charte : plus il y a de texte à lire dessus, plus il est couvrant.
// "thin" et "medium" posent un voile neutre, sans la couleur du thème.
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
  color: v-bind("themeVars.textColor1");
  box-shadow: v-bind("themeVars.boxShadowGlass");

  &.thin {
    background: v-bind("themeVars.glass.color");
    box-shadow:
      v-bind("themeVars.boxShadowGlass"),
      0 2px 10px light-dark(rgb(0 0 0 / 0.1), transparent);
    backdrop-filter: v-bind("themeVars.glass.filter");
  }

  // "medium" n'a pas de backdrop-filter : avec une dizaine de widgets à l'écran, chaque élément flouté
  // coûterait une passe de rendu à chaque image
  &.medium {
    --glass-veil: v-bind("themeVars.glass.colorWithoutBlur");

    background: var(--glass-veil);
  }

  &.thick {
    background: v-bind("themeVars.modalColor");
    backdrop-filter: blur(30px) saturate(1.4);
  }

  &.dense {
    background: color-mix(
      in srgb,
      v-bind("themeVars.modalColor") 60%,
      v-bind("themeVars.bodyColor")
    );
  }

  @media (prefers-reduced-transparency: reduce) {
    background: v-bind("themeVars.popoverColor");
  }

  @media (prefers-contrast: more) {
    outline: 1.5px solid v-bind("themeVars.borderColor");
  }
}
</style>
