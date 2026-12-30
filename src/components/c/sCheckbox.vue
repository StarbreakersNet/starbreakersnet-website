<script setup lang="ts">
import { NCheckbox, type CheckboxProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ CheckboxProps>();
</script>

<template>
  <n-checkbox v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-checkbox>
</template>
