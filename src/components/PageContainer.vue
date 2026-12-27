<script lang="ts" setup>
import { useThemeVars } from "naive-ui";

// Marges d'une page qui défile sous l'en-tête et la barre de Safari. Chaque page porte les siennes, et pas
// AppLayout : pendant la transition, celle qui part prendrait celles de la suivante et sauterait
const themeVars = useThemeVars();
</script>

<template>
  <div class="page-container">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.page-container {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 6.5rem var(--page-margin, v-bind("themeVars.pageMargin"))
    calc(var(--bar-height) + 2.5rem);

  @media (max-width: variables.$sn-phone) {
    padding: 5rem 0.875rem calc(var(--bar-height) + 1.5rem);
  }
}
</style>
