<script lang="ts" setup>
const { title, description = "" } = defineProps<{
  title: string;
  description?: string;
  /** Fond derrière l'exemple, une valeur CSS */
  background?: string;
}>();
</script>

<template>
  <figure class="charter-figure">
    <div :style="{ background }" class="frame">
      <slot />
    </div>
    <figcaption class="caption">
      <strong class="name">{{ title }}</strong>
      <span v-if="description" class="description">{{ description }}</span>
      <slot name="actions" />
    </figcaption>
  </figure>
</template>

<style lang="scss" scoped>
.charter-figure {
  .frame {
    position: relative;
    display: grid;
    place-items: center;
    height: var(--figure-height, 220px);
    overflow: hidden;
    border-radius: 28px;
    background: var(--color-surface);
  }

  .caption {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    margin-top: 12px;
  }

  .name {
    font-weight: 700;
    line-height: 1.35;
  }

  .description {
    font-size: 16px;
    line-height: 1.45;
    color: var(--color-text-soft);
  }
}
</style>
