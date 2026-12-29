<script setup lang="ts">
import { NBreadcrumb, type BreadcrumbProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ BreadcrumbProps>();
</script>

<template>
  <n-breadcrumb v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-breadcrumb>
</template>
