<script setup lang="ts">
import { NDrawer, type DrawerProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ DrawerProps>();
</script>

<template>
  <n-drawer v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-drawer>
</template>
