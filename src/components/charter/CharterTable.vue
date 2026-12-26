<script lang="ts" setup>
import HScrollbar from "@/components/c/hScrollbar.vue";
import HTable from "@/components/c/hTable.vue";

const { columns } = defineProps<{
  columns: string[];
}>();
</script>

<template>
  <h-scrollbar x-scrollable>
    <h-table :bordered="false" class="charter-table">
      <thead>
        <tr>
          <th v-for="column in columns" :key="column" scope="col">{{ column }}</th>
        </tr>
      </thead>
      <tbody>
        <slot />
      </tbody>
    </h-table>
  </h-scrollbar>
</template>

<style lang="scss" scoped>
.charter-table {
  th {
    white-space: nowrap;
  }

  :deep(td) {
    min-width: 8rem;
  }

  :deep(.wide) {
    min-width: 14.375rem;
  }

  :deep(td:first-child) {
    font-weight: 700;
  }
}
</style>
