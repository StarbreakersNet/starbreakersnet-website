<script lang="ts" setup>
import HH2 from "@/components/c/hH2.vue";
const { title } = defineProps<{
  title: string;
}>();
</script>

<template>
  <section class="charter-chapter">
    <h-h2 class="title">{{ title }}</h-h2>
    <slot />
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-chapter {
  padding: 120px var(--page-margin) 0;
  scroll-margin-top: 0;

  .title {
    font-size: clamp(2.75rem, 6vw, 5.5rem);
    line-height: 1;
  }

  @media (max-width: variables.$sn-phone) {
    padding-top: 96px;
  }
}
</style>
