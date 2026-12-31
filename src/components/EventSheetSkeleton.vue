<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import SFlex from "@/components/c/sFlex.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";

const themeVars = useThemeVars();
</script>

<template>
  <s-flex :size="24" class="event-sheet-skeleton" vertical>
    <s-skeleton class="image" />
    <s-skeleton class="title" width="min(28rem, 80%)" />
    <s-skeleton :repeat="3" text />
  </s-flex>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.event-sheet-skeleton {
  .image {
    height: auto;
    aspect-ratio: 21 / 9;
    border-radius: v-bind("themeVars.borderRadiusLarge");
  }

  .title {
    height: 3rem;
  }

  @media (max-width: variables.$sn-tablet) {
    .image {
      aspect-ratio: 16 / 9;
    }
  }
}
</style>
