<script setup lang="ts">
import { NScrollbar, type ScrollbarInst, type ScrollbarProps } from "naive-ui";
import { useTemplateRef } from "vue";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ ScrollbarProps>();

const scrollbarRef = useTemplateRef<ScrollbarInst>("scrollbarRef");

// Délégation à NScrollbar en conservant les surcharges de scrollTo / scrollBy
const scrollTo = ((...args: unknown[]) =>
  scrollbarRef.value &&
  Reflect.apply(
    scrollbarRef.value.scrollTo,
    scrollbarRef.value,
    args
  )) as ScrollbarInst["scrollTo"];
const scrollBy = ((...args: unknown[]) =>
  scrollbarRef.value &&
  Reflect.apply(
    scrollbarRef.value.scrollBy,
    scrollbarRef.value,
    args
  )) as ScrollbarInst["scrollBy"];

defineExpose({ scrollTo, scrollBy });
</script>

<template>
  <n-scrollbar ref="scrollbarRef" v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-scrollbar>
</template>
