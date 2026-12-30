<script setup lang="ts">
import { NStatistic, type StatisticProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ StatisticProps>();
</script>

<template>
  <n-statistic v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-statistic>
</template>
