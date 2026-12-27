<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import SFlex from "@/components/c/sFlex.vue";

// Marges d'une page qui défile sous l'en-tête. Chaque page porte les siennes, et pas AppLayout : pendant la
// transition, celle qui part prendrait celles de la suivante et sauterait
const themeVars = useThemeVars();
</script>

<template>
  <s-flex :size="0" class="page-container" vertical>
    <slot />
  </s-flex>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.page-container {
  min-height: 100%;
  padding: 6.5rem var(--page-margin, v-bind("themeVars.pageMargin")) 2.5rem;

  @media (max-width: variables.$sn-phone) {
    // En bas, la place de la barre de Safari
    padding: 5rem 0.875rem 4.5rem;
  }
}
</style>
