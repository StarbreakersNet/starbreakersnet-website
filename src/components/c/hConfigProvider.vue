<script setup lang="ts">
import { NConfigProvider, type ConfigProviderProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ ConfigProviderProps>();
</script>

<template>
  <n-config-provider v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-config-provider>
</template>
