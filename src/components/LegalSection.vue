<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import SFlex from "@/components/c/sFlex.vue";
import SH2 from "@/components/c/sH2.vue";

const { title } = defineProps<{
  title: string;
}>();
const themeVars = useThemeVars();
</script>

<template>
  <section class="legal-section">
    <s-h2>{{ title }}</s-h2>
    <s-flex :size="18" class="text" vertical>
      <slot />
    </s-flex>
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.legal-section {
  display: grid;
  grid-template-columns: minmax(0, 18.75rem) minmax(0, 1fr);
  gap: 1.125rem 3.5rem;
  padding: 2.25rem 0 2.75rem;
  border-top: 1px solid v-bind("themeVars.dividerColor");

  .text {
    text-wrap: pretty;
  }

  @media (max-width: variables.$sn-phone) {
    grid-template-columns: minmax(0, 1fr);
    padding: 1.75rem 0 2.125rem;
  }
}
</style>
