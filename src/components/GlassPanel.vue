<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, useTemplateRef } from "vue";
import { useGlassOpacity } from "@/composables/useGlassOpacity";
import type { GlassThickness } from "@/types/GlassThickness";

// Le verre de la charte : plus il y a de texte à lire dessus, plus il est couvrant.
// "thin" et "medium" posent un voile neutre, un peu plus opaque quand le fond gêne la lecture.
const {
  thickness,
  tag = "div",
  ignoreMedia = false,
} = defineProps<{
  thickness: GlassThickness;
  tag?: string;
  /** Mesure seulement les couleurs de fond, quand un dégradé cache l'image ou la vidéo ici */
  ignoreMedia?: boolean;
}>();

const themeVars = useThemeVars();

const panelRef = useTemplateRef<HTMLElement>("panelRef");

const opacity = useGlassOpacity(panelRef, () => ({
  thickness: thickness === "thin" || thickness === "medium" ? thickness : null,
  ignoreMedia,
}));

const veil = computed(
  () => `color-mix(in srgb, ${themeVars.value.glass.color} ${opacity.value * 100}%, transparent)`
);
</script>

<template>
  <component :is="tag" ref="panelRef" :class="thickness" class="glass-panel">
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.glass-panel {
  color: v-bind("themeVars.textColor1");
  box-shadow: v-bind("themeVars.boxShadowGlass");

  &:is(.thin, .medium) {
    --glass-veil: v-bind(veil);

    background-color: var(--glass-veil);
    transition: background-color 1.2s;
  }

  &.thin {
    box-shadow:
      v-bind("themeVars.boxShadowGlass"),
      0 2px 10px light-dark(rgb(0 0 0 / 0.1), transparent);
    backdrop-filter: v-bind("themeVars.glass.filter");
  }

  // "medium" n'a pas de backdrop-filter : avec une dizaine de widgets à l'écran, chaque élément flouté
  // coûterait une passe de rendu à chaque image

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
