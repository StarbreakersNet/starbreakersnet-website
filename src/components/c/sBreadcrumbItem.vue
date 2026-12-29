<script setup lang="ts">
import { NBreadcrumbItem, type BreadcrumbItemProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ BreadcrumbItemProps>();
</script>

<template>
  <n-breadcrumb-item v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-breadcrumb-item>
</template>
