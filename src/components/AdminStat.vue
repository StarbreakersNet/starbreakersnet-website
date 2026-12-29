<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import type { RouteLocationRaw } from "vue-router";
import SText from "@/components/c/sText.vue";

// Un chiffre du tableau de bord, qui mène à la liste qu'il compte
const { label, value, detail, to } = defineProps<{
  label: string;
  value?: number;
  detail: string;
  to: RouteLocationRaw;
}>();

const themeVars = useThemeVars();
</script>

<template>
  <router-link :to="to" class="admin-stat">
    <s-text class="label" depth="3">{{ label }}</s-text>
    <span class="value">{{ value ?? "–" }}</span>
    <s-text class="detail" depth="3">{{ detail }}</s-text>
  </router-link>
</template>

<style lang="scss" scoped>
.admin-stat {
  display: grid;
  gap: 0.125rem;
  padding: 0.875rem 1rem;
  border: 1px solid v-bind("themeVars.dividerColor");
  border-radius: v-bind("themeVars.borderRadiusLarge");
  background: v-bind("themeVars.cardColor");
  transition: border-color 0.2s;

  &:hover {
    border-color: v-bind("themeVars.borderColor");
  }

  .label {
    font-size: 0.8125rem;
    font-weight: 500;
  }

  .value {
    color: v-bind("themeVars.textColor1");
    font-size: 1.75rem;
    font-weight: 600;
    line-height: 1.2;
  }

  .detail {
    font-size: 0.8125rem;
  }
}
</style>
