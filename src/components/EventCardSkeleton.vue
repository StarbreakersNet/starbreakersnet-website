<script lang="ts" setup>
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
</script>

<template>
  <s-card class="event-card-skeleton" size="small">
    <template #cover>
      <s-skeleton sharp class="image" />
    </template>
    <template #default>
      <s-flex :size="8" class="texts" vertical>
        <s-skeleton text width="70%" />
        <s-skeleton text width="90%" />
        <s-skeleton text width="45%" />
      </s-flex>
    </template>
  </s-card>
</template>

<style lang="scss" scoped>
.event-card-skeleton {
  overflow: hidden;

  .image {
    height: auto;
    aspect-ratio: 16 / 9;
  }

  .texts {
    padding-top: 1.125rem;
  }
}
</style>
