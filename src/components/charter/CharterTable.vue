<script lang="ts" setup>
import SScrollbar from "@/components/c/sScrollbar.vue";
import STable from "@/components/c/sTable.vue";

const { columns } = defineProps<{
  columns: string[];
}>();
</script>

<template>
  <s-scrollbar x-scrollable>
    <s-table :bordered="false" class="charter-table">
      <thead>
        <tr>
          <th v-for="column in columns" :key="column" scope="col">{{ column }}</th>
        </tr>
      </thead>
      <tbody>
        <slot />
      </tbody>
    </s-table>
  </s-scrollbar>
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
