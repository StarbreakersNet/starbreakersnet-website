<script setup lang="ts">
import { NConfigProvider } from "naive-ui";
import { computed } from "vue";
import type { ThemeColors } from "@/assets/themes/naive.common";
import type { ThemeType } from "@/types/User";
import { getNaiveOverrideTheme, getNaiveTheme, getThemeCssVars } from "@/utils/naiveTheme";

// Montre son contenu dans un thème choisi, quel que soit celui du site, avec au besoin ses propres couleurs
const { theme, colors = undefined } = defineProps<{
  theme: ThemeType;
  colors?: Partial<ThemeColors>;
}>();

const naiveTheme = computed(() => getNaiveTheme(theme));
const overrides = computed(() => getNaiveOverrideTheme(theme, colors));
const cssVars = computed(() => ({
  ...getThemeCssVars({ ...naiveTheme.value.common, ...overrides.value.common }),
  colorScheme: theme,
}));
</script>

<template>
  <n-config-provider
    :style="cssVars"
    :theme="naiveTheme"
    :theme-overrides="overrides"
    class="theme-provider"
    inline-theme-disabled>
    <slot />
  </n-config-provider>
</template>

<style lang="scss" scoped>
.theme-provider {
  color: var(--text-color-1);
}
</style>
