<script setup lang="ts">
import { NEmpty, type EmptyProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ EmptyProps>();
</script>

<template>
  <n-empty v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-empty>
</template>
