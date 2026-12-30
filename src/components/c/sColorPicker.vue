<script setup lang="ts">
import { NColorPicker, type ColorPickerProps, type ColorPickerSlots } from "naive-ui";

interface Props extends /* @vue-ignore */ ColorPickerProps {
  showAlpha?: boolean;
  modes?: ColorPickerProps["modes"];
}

defineOptions({ inheritAttrs: false });

const { showAlpha = false, modes = ["hex"] } = defineProps<Props>();

defineSlots<ColorPickerSlots>();
</script>

<template>
  <n-color-picker :modes="modes" :show-alpha="showAlpha" v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name as keyof ColorPickerSlots" v-bind="slotProps ?? {}" />
    </template>
  </n-color-picker>
</template>

<style lang="scss" scoped>
// La couleur choisie déborde des coins arrondis du thème
.n-color-picker :deep(.n-color-picker-trigger__fill) {
  overflow: hidden;
}
</style>
