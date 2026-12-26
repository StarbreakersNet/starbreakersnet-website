<script setup lang="ts">
import { NDrawerContent, type DrawerContentProps, type DrawerContentSlots } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ DrawerContentProps>();

defineSlots<DrawerContentSlots>();
</script>

<template>
  <n-drawer-content v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name as keyof DrawerContentSlots" v-bind="slotProps ?? {}" />
    </template>
  </n-drawer-content>
</template>
