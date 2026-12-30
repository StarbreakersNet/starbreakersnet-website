<script setup lang="ts">
import { NPagination, type PaginationProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ PaginationProps>();
</script>

<template>
  <n-pagination v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-pagination>
</template>
