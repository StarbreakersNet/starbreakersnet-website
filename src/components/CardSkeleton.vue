<script lang="ts" setup>
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";

// À la place d'une carte de formulaire
const { fields = 2 } = defineProps<{
  fields?: number;
}>();
</script>

<template>
  <s-card size="small">
    <s-flex :size="20" vertical>
      <div v-for="field in fields" :key="field">
        <s-skeleton text width="7rem" />
        <s-skeleton size="medium" />
      </div>
    </s-flex>
  </s-card>
</template>
