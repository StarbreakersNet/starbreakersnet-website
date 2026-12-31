<script lang="ts" setup>
import { useThemeVars } from "naive-ui";

const themeVars = useThemeVars();
</script>

<template>
  <div class="beta-marker">Beta</div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.beta-marker {
  position: fixed;
  top: 50%;
  right: 0;
  // Devant les fenêtres de Naive UI, qui montent à partir de 2000
  z-index: 10000;
  padding: 0.875rem 0;
  border-radius: v-bind("themeVars.borderRadius") 0 0 v-bind("themeVars.borderRadius");
  background: v-bind("themeVars.brandAccentColor");
  color: v-bind("themeVars.brandPrimaryColor");
  font-weight: 700;
  font-size: 0.8125rem;
  line-height: 1.5rem;
  writing-mode: vertical-rl;
  transform: translateY(-50%);
  pointer-events: none;

  @media (max-width: variables.$sn-phone) {
    font-size: 0.6875rem;
    line-height: 1rem;
  }
}
</style>
