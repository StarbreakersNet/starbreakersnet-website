<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import HFlex from "@/components/c/hFlex.vue";
import HH3 from "@/components/c/hH3.vue";

const { title } = defineProps<{
  title: string;
}>();
const themeVars = useThemeVars();
</script>

<template>
  <article class="charter-topic">
    <h-flex :size="14" class="intro" vertical>
      <h-h3 class="title">{{ title }}</h-h3>
      <slot name="intro" />
    </h-flex>
    <div class="content">
      <slot />
    </div>
  </article>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-topic {
  display: grid;
  grid-template-columns: minmax(0, 21.25rem) minmax(0, 1fr);
  gap: 2rem 4.5rem;
  margin-top: 3.5rem;
  padding-top: 2.5rem;
  border-top: 1px solid v-bind("themeVars.dividerColor");

  .title {
    margin-bottom: 0.25rem;
    font-size: 2.125rem;
  }

  .intro {
    text-wrap: pretty;
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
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
