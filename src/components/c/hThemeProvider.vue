<script setup lang="ts">
import { NConfigProvider } from "naive-ui";
import { computed } from "vue";
import { getNaiveOverrideTheme, getNaiveTheme } from "@/utils/naiveTheme";
import type { ThemeType } from "@/types/User";

// Montre son contenu dans un thème choisi, quel que soit celui du site
const { theme } = defineProps<{
  theme: ThemeType;
}>();

const naiveTheme = computed(() => getNaiveTheme(theme));
const overrides = computed(() => getNaiveOverrideTheme(theme));
</script>

<template>
  <n-config-provider
    :class="`theme-${theme}`"
    :theme="naiveTheme"
    :theme-overrides="overrides"
    inline-theme-disabled>
    <slot />
  </n-config-provider>
</template>
