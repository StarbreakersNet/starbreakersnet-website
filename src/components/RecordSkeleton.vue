<script lang="ts" setup>
import { computed } from "vue";
import SFlex from "@/components/c/sFlex.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import type { SkeletonMedia } from "@/types/SkeletonMedia";

// À la place d'un AdminRecord, ou d'une simple cellule, tant que ses données se chargent
const {
  index = 0,
  media,
  detailed = false,
} = defineProps<{
  /** Rang dans la liste : les longueurs changent d'une ligne à l'autre */
  index?: number;
  media?: SkeletonMedia;
  /** Une précision sous le titre */
  detailed?: boolean;
}>();

const WIDTHS = [70, 50, 85, 60, 75];

const width = computed(() => `${WIDTHS[index % WIDTHS.length]}%`);
</script>

<template>
  <s-flex :size="12" :wrap="false" class="record-skeleton">
    <s-skeleton v-if="media" v-bind="media" class="media" />
    <div class="texts">
      <s-skeleton :width="width" text />
      <s-skeleton v-if="detailed" text width="40%" />
    </div>
  </s-flex>
</template>

<style lang="scss" scoped>
.record-skeleton {
  .media {
    flex: none;
  }

  .texts {
    display: grid;
    gap: 0.25rem;
    flex: 1;
    max-width: 14rem;
  }
}
</style>
