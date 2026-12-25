<script lang="ts" setup>
const { title } = defineProps<{
  title: string;
}>();
</script>

<template>
  <article class="charter-topic">
    <div class="intro">
      <h3 class="title">{{ title }}</h3>
      <slot name="intro" />
    </div>
    <div class="content">
      <slot />
    </div>
  </article>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-topic {
  display: grid;
  grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
  gap: 32px 72px;
  margin-top: 56px;
  padding-top: 40px;
  border-top: 1px solid var(--divider-color);

  .title {
    margin-bottom: 18px;
    font-size: 2.125rem;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }

  .intro {
    text-wrap: pretty;

    :deep(p + p) {
      margin-top: 14px;
    }
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: 24px;
    min-width: 0;
  }

  @media (max-width: 1100px) {
    grid-template-columns: minmax(0, 1fr);

    .intro {
      max-width: 62ch;
    }
  }
}
</style>
