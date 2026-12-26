<script setup lang="ts">
import { NH3, type H3Props } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ H3Props>();
</script>

<template>
  <n-h3 v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-h3>
</template>
