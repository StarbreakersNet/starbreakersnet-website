<script lang="ts" setup>
import type { RouteLocationRaw } from "vue-router";
import SCard from "@/components/c/sCard.vue";
import SStatistic from "@/components/c/sStatistic.vue";
import SText from "@/components/c/sText.vue";

// Un chiffre du tableau de bord, qui mène à la liste qu'il compte
const { label, value, detail, to } = defineProps<{
  label: string;
  value?: number;
  detail: string;
  to: RouteLocationRaw;
}>();
</script>

<template>
  <router-link :to="to" class="admin-stat">
    <s-card hoverable size="small">
      <s-statistic :label="label" :value="value ?? '–'" />
      <s-text class="detail" depth="3">{{ detail }}</s-text>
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
