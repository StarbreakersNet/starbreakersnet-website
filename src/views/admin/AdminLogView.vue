<script lang="ts" setup>
import { computed, onMounted, ref, watch } from "vue";
import AdminPage from "@/components/AdminPage.vue";
import AdminTable from "@/components/AdminTable.vue";
import SSelect from "@/components/c/sSelect.vue";
import SText from "@/components/c/sText.vue";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { ADMIN_LOG_ACTION_LABELS } from "@/models/AdminLogActionLabel";
import { ADMIN_MODULE_GROUPS } from "@/models/AdminModule";
import { useAdminLogStore } from "@/stores/adminLog";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminLogEntry } from "@/types/AdminLogEntry";
import { findAdminModule } from "@/utils/adminModules";
import { formatDateTime, formatRelativeDate } from "@/utils/dateFormat";

const COLUMNS: AdminColumn[] = [
  { key: "at", title: "Date", width: 180 },
  { key: "actorName", title: "Par", width: 140 },
  { key: "action", title: "Action", minWidth: 260, main: true },
  { key: "module", title: "Module", width: 160 },
];

const MODULE_OPTIONS = ADMIN_MODULE_GROUPS.flatMap(({ modules }) => modules)
  .filter(({ permission }) => permission && permission !== "log")
  .map(({ routeName, label }) => ({ value: routeName, label }));

const log = useAdminLogStore();
const { query, update } = useListQuery({ search: "", module: "", page: "1" });

const loading = useLoader();
const entries = ref<AdminLogEntry[]>([]);
const total = ref(0);
const failed = ref(false);

const page = computed(() => Number(query.value.page));

async function fetchPage() {
  const result = await log.fetchEntries({ ...query.value, page: page.value });

  failed.value = !result;
  entries.value = result?.entries ?? [];
  total.value = result?.total ?? 0;
}

async function load() {
  await loading.run(fetchPage);
}

watch(query, (value, previous) => {
  if (JSON.stringify(value) !== JSON.stringify(previous)) {
    load();
  }
});

onMounted(load);
</script>

<template>
  <admin-page
    detail="Qui a fait quoi dans l'administration, du plus récent au plus ancien."
    title="Journal">
    <admin-table
      :columns="COLUMNS"
      :failed="failed"
      :loading="loading.loading"
      :page="page"
      :rows="entries"
      :search="query.search"
      :total="total"
      empty-text="Aucune action ne correspond."
      search-placeholder="Membre ou élément"
      @retried="load()"
      @update:page="update({ page: String($event) })"
      @update:search="update({ search: $event })">
      <template #filters>
        <s-select
          :options="MODULE_OPTIONS"
          :value="query.module || null"
          class="module-filter"
          clearable
          placeholder="Tous les modules"
          @update:value="update({ module: $event ?? '' })" />
      </template>
      <template #cell-at="{ row }">{{ formatDateTime(row.at) }}</template>
      <template #cell-action="{ row }">
        {{ ADMIN_LOG_ACTION_LABELS[row.action] }} :
        <s-text strong>{{ row.targetName }}</s-text>
        <s-text v-if="row.detail" class="detail" depth="3" tag="div">{{ row.detail }}</s-text>
        <s-text class="detail phone" depth="3" tag="div">
          {{ row.actorName }}, {{ formatRelativeDate(row.at) }}
        </s-text>
      </template>
      <template #cell-module="{ row }">{{ findAdminModule(row.module)?.module.label }}</template>
    </admin-table>
  </admin-page>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.module-filter {
  width: 12rem;

  @media (max-width: variables.$sn-phone) {
    width: 100%;
  }
}

.detail {
  font-size: 0.8125rem;
}

@media (min-width: calc(variables.$sn-phone + 1px)) {
  .phone {
    display: none;
  }
}
</style>
