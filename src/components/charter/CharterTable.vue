<script lang="ts" setup>
const { columns } = defineProps<{
  columns: string[];
}>();
</script>

<template>
  <div class="charter-table">
    <table>
      <thead>
        <tr>
          <th v-for="column in columns" :key="column" scope="col">{{ column }}</th>
        </tr>
      </thead>
      <tbody>
        <slot />
      </tbody>
    </table>
  </div>
</template>

<style lang="scss" scoped>
.charter-table {
  overflow-x: auto;

  table {
    width: 100%;
    border-collapse: collapse;
    line-height: 1.4;
    text-align: left;
  }

  th {
    padding: 0 20px 12px 0;
    font-size: 15px;
    font-weight: 600;
    color: var(--color-text-soft);
    white-space: nowrap;
  }

  :deep(td) {
    min-width: 128px;
    padding: 13px 20px 13px 0;
    border-top: 1px solid var(--color-separator);
  }

  :deep(.wide) {
    min-width: 230px;
  }

  :deep(td:first-child) {
    font-weight: 700;
  }
}
</style>
