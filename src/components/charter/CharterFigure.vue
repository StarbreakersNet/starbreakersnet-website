<script lang="ts" setup>
import { useThemeVars } from "naive-ui";

const { title, description = "" } = defineProps<{
  title: string;
  description?: string;
  /** Fond derrière l'exemple, une valeur CSS */
  background?: string;
}>();
const themeVars = useThemeVars();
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
    height: var(--figure-height, 13.75rem);
    overflow: hidden;
    border-radius: 1.75rem;
    background: v-bind("themeVars.cardColor");
  }

  .caption {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    margin-top: 0.75rem;
  }

  .name {
    font-weight: 700;
    line-height: 1.35;
  }

  .description {
    font-size: 1rem;
    line-height: 1.45;
    color: v-bind("themeVars.textColor3");
  }
}
</style>
