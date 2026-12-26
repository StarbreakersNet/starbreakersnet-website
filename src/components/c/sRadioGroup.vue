<script setup lang="ts">
import { NRadioGroup, type RadioGroupProps, useThemeVars } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ RadioGroupProps>();

const themeVars = useThemeVars();
</script>

<template>
  <n-radio-group v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-radio-group>
</template>

<style lang="scss" scoped>
// Barre et pastille du choix : couleurs, hauteur, contour et focus viennent du thème (Radio)
.n-radio-group--button-group {
  display: inline-flex;
  flex-wrap: wrap;
  height: auto;
  padding: 0.25rem;
  border-radius: v-bind("themeVars.borderRadiusLarge");
  background: v-bind("themeVars.buttonColor2");

  :deep(.n-radio-button) {
    border-radius: var(--n-button-border-radius);
    font-weight: v-bind("themeVars.fontWeightStrong");
  }

  :deep(.n-radio-button__state-border) {
    border-radius: inherit;
  }
}
</style>
