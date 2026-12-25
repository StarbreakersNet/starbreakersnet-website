<script lang="ts" setup>
const { title } = defineProps<{
  title: string;
}>();
</script>

<template>
  <section class="legal-section">
    <h2 class="title">{{ title }}</h2>
    <div class="text">
      <slot />
    </div>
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

  .title {
    font-size: 1.625rem;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 18px;
    line-height: 1.6;
    text-wrap: pretty;
  }

  @media (max-width: variables.$sn-phone) {
    grid-template-columns: minmax(0, 1fr);
    padding: 28px 0 34px;
  }
}
</style>
