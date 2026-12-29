<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import STimeline from "@/components/c/sTimeline.vue";
import STimelineItem from "@/components/c/sTimelineItem.vue";
import { useLoader } from "@/composables/useLoader";
import { ADMIN_LOG_ACTION_LABELS } from "@/models/AdminLogActionLabel";
import { type AdminLogQuery, useAdminLogStore } from "@/stores/adminLog";
import type { AdminLogEntry } from "@/types/AdminLogEntry";
import { formatRelativeDate } from "@/utils/dateFormat";

// Les dernières actions du journal, toutes ou celles d'un élément
const {
  query = {},
  max = 8,
  named = false,
} = defineProps<{
  query?: AdminLogQuery;
  max?: number;
  /** Rappelle l'élément concerné */
  named?: boolean;
}>();

const log = useAdminLogStore();

const loading = useLoader();
const entries = ref<AdminLogEntry[]>([]);

const shown = computed(() => entries.value.slice(0, max));

function getTitle({ action, targetName }: AdminLogEntry) {
  const label = ADMIN_LOG_ACTION_LABELS[action];

  return named ? `${label} : ${targetName}` : label;
}

async function load() {
  entries.value = (await log.fetchEntries(query))?.entries ?? [];
}

onMounted(() => loading.run(load));
</script>

<template>
  <s-skeleton v-if="loading.loading" :repeat="4" text />
  <s-timeline v-else-if="shown.length" class="admin-log-timeline">
    <s-timeline-item
      v-for="entry in shown"
      :key="entry.id"
      :content="entry.detail ?? undefined"
      :time="`${entry.actorName}, ${formatRelativeDate(entry.at)}`"
      :title="getTitle(entry)" />
  </s-timeline>
  <s-empty v-else :show-icon="false" description="Rien pour l'instant." />
</template>
