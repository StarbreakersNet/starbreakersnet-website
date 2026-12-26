<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import SH2 from "@/components/c/sH2.vue";

const { title } = defineProps<{
  title: string;
}>();
const themeVars = useThemeVars();
</script>

<template>
  <section class="charter-chapter">
    <s-h2 class="title">{{ title }}</s-h2>
    <slot />
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-chapter {
  padding: 7.5rem v-bind("themeVars.pageMargin") 0;
  scroll-margin-top: 0;

  .title {
    font-size: clamp(2.75rem, 6vw, 5.5rem);
    line-height: 1;
  }

  @media (max-width: variables.$sn-phone) {
    padding-top: 6rem;
  }
}
</style>
