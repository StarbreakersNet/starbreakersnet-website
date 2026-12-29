<script lang="ts" setup>
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import SText from "@/components/c/sText.vue";

const {
  loading = false,
  failed = false,
  empty = false,
  emptyText,
} = defineProps<{
  loading?: boolean;
  /** Le chargement a échoué : propose de réessayer */
  failed?: boolean;
  empty?: boolean;
  emptyText: string;
}>();

const emit = defineEmits<{
  retried: [];
}>();

const PLACEHOLDERS = 4;
</script>

<template>
  <s-flex :size="12" class="admin-list" vertical>
    <s-alert v-if="failed" type="error">
      <template #header>Impossible de charger la liste</template>
      <template #default>
        <s-button :loading="loading" secondary size="small" @click="emit('retried')">
          Réessayer
        </s-button>
      </template>
    </s-alert>
    <template v-else-if="loading && empty">
      <s-skeleton v-for="row in PLACEHOLDERS" :key="row" :sharp="false" height="6.5rem" />
    </template>
    <s-text v-else-if="empty" class="empty" depth="3">{{ emptyText }}</s-text>
    <slot v-else />
  </s-flex>
</template>

<style lang="scss" scoped>
.admin-list {
  .empty {
    padding: 2rem 0;
    text-align: center;
  }
}
</style>
