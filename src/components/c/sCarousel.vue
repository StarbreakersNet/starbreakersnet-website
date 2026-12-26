<script setup lang="ts">
import { NCarousel, type CarouselInst, type CarouselProps, type CarouselSlots } from "naive-ui";
import { useTemplateRef } from "vue";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ CarouselProps>();

defineSlots<CarouselSlots>();

const carouselRef = useTemplateRef<CarouselInst>("carouselRef");

function prev() {
  carouselRef.value?.prev();
}

function next() {
  carouselRef.value?.next();
}

defineExpose({ prev, next });
</script>

<template>
  <n-carousel ref="carouselRef" v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name as keyof CarouselSlots" v-bind="slotProps ?? {}" />
    </template>
  </n-carousel>
</template>
