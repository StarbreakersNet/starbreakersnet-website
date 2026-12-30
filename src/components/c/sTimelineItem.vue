<script setup lang="ts">
import { NTimelineItem, type TimelineItemProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ TimelineItemProps>();
</script>

<template>
  <n-timeline-item v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-timeline-item>
</template>
