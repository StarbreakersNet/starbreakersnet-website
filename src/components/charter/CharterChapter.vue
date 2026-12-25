<script lang="ts" setup>
const { title } = defineProps<{
  title: string;
}>();
</script>

<template>
  <section :aria-label="title" class="charter-chapter">
    <h2 class="title">{{ title }}</h2>
    <slot />
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-chapter {
  padding: 120px var(--page-margin) 0;
  scroll-margin-top: 0;

  .title {
    font-size: clamp(44px, 6vw, 88px);
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.035em;
  }

  @media (max-width: variables.$sn-phone) {
    padding-top: 96px;
  }
}
</style>
