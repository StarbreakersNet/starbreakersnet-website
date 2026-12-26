<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import type { ThemeColors } from "@/assets/themes/naive.common";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import type { ThemeType } from "@/types/User";
import { getThemeColors } from "@/utils/naiveTheme";

// Morceau de page montré dans un thème choisi, sur le fond de ce thème
const { theme, colors = undefined } = defineProps<{
  theme: ThemeType;
  colors?: Partial<ThemeColors>;
}>();

const themeVars = useThemeVars();

const background = computed(() => colors?.bodyColor ?? getThemeColors(theme).bodyColor);
</script>

<template>
  <s-theme-provider :colors :theme class="charter-panel">
    <slot />
  </s-theme-provider>
</template>

<style lang="scss" scoped>
.charter-panel {
  border-radius: v-bind("themeVars.borderRadiusLarge");
  background: v-bind("background");
}
</style>
