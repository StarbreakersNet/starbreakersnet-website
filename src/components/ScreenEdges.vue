<script lang="ts" setup>
import type { ScreenEdgeColors } from "@/types/ScreenEdgeColors";

// Couleur derrière la barre d'état et la barre d'adresse de Safari sur iPhone. Un site ne peut rien y
// dessiner : depuis iOS 26, Safari les remplit avec la couleur d'un élément fixe collé à chaque bord.
defineProps<ScreenEdgeColors>();
</script>

<template>
  <div class="screen-edge top" />
  <div class="screen-edge bottom" />
</template>

<style lang="scss" scoped>
.screen-edge {
  display: none;

  // Safari sur iPhone et iPad seulement
  @supports (-webkit-touch-callout: none) {
    position: fixed;
    right: 0;
    left: 0;
    z-index: 160;
    display: block;
    // Safari ignore une bande de 10 px ou moins, ou opaque à moins de 10 %. Sa couleur, elle, est lue
    // sans tenir compte de l'opacité.
    height: 12px;
    opacity: 0.15;
    pointer-events: none;
  }

  &.top {
    top: -6px;
    background-color: v-bind(top);
  }

  &.bottom {
    bottom: -6px;
    background-color: v-bind(bottom);
  }
}
</style>
