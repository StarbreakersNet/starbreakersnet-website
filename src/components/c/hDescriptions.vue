<script setup lang="ts">
import { NDescriptions, type DescriptionsProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ DescriptionsProps>();
</script>

<template>
  <n-descriptions v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-descriptions>
</template>
