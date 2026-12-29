<script lang="ts" setup>
import type { RouteLocationRaw } from "vue-router";
import SCard from "@/components/c/sCard.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import SStatistic from "@/components/c/sStatistic.vue";
import SText from "@/components/c/sText.vue";

// Un chiffre du tableau de bord, qui mène à la liste qu'il compte
const {
  label,
  value = 0,
  detail,
  to,
  loading = false,
} = defineProps<{
  label: string;
  value?: number;
  detail: string;
  to: RouteLocationRaw;
  loading?: boolean;
}>();
</script>

<template>
  <router-link :to="to" class="admin-stat">
    <s-card hoverable size="small">
      <s-statistic :label="label">
        <s-skeleton v-if="loading" text width="3rem" />
        <template v-else>{{ value }}</template>
      </s-statistic>
      <s-text class="detail" depth="3">
        <s-skeleton v-if="loading" text width="70%" />
        <template v-else>{{ detail }}</template>
      </s-text>
    </s-card>
  </router-link>
</template>

<style lang="scss" scoped>
.admin-stat {
  display: grid;

  .detail {
    font-size: 0.8125rem;
  }
}
</style>
