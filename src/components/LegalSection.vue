<script lang="ts" setup>
import HFlex from "@/components/c/hFlex.vue";
import HH2 from "@/components/c/hH2.vue";
const { title } = defineProps<{
  title: string;
}>();
</script>

<template>
  <section class="legal-section">
    <h-h2>{{ title }}</h-h2>
    <h-flex :size="18" class="text" vertical>
      <slot />
    </h-flex>
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.legal-section {
  display: grid;
  grid-template-columns: minmax(0, 300px) minmax(0, 1fr);
  gap: 18px 56px;
  padding: 36px 0 44px;
  border-top: 1px solid var(--divider-color);

  .text {
    text-wrap: pretty;
  }

  @media (max-width: variables.$sn-phone) {
    grid-template-columns: minmax(0, 1fr);
    padding: 28px 0 34px;
  }
}
</style>
