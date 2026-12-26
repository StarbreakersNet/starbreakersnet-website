<script setup lang="ts">
import { NConfigProvider } from "naive-ui";
import { computed } from "vue";
import type { ThemeColors } from "@/assets/themes/naive.common";
import type { ThemeType } from "@/types/User";
import { getNaiveOverrideTheme, getNaiveTheme } from "@/utils/naiveTheme";

// Montre son contenu dans un thème choisi, quel que soit celui du site, avec au besoin ses propres couleurs
const { theme, colors = undefined } = defineProps<{
  theme: ThemeType;
  colors?: Partial<ThemeColors>;
}>();

const naiveTheme = computed(() => getNaiveTheme(theme));
const overrides = computed(() => getNaiveOverrideTheme(theme, colors));
</script>

<template>
  <n-config-provider
    :style="{ color: overrides.common?.textColor1, colorScheme: theme }"
    :theme="naiveTheme"
    :theme-overrides="overrides"
    inline-theme-disabled>
    <slot />
  </n-config-provider>
</template>
