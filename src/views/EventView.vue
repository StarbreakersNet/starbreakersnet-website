<script lang="ts" setup>
import { IconArrowLeft } from "@tabler/icons-vue";
import { computed, watch } from "vue";
import { useRouter } from "vue-router";
import EventSheet from "@/components/EventSheet.vue";
import EventSheetSkeleton from "@/components/EventSheetSkeleton.vue";
import PageContainer from "@/components/PageContainer.vue";
import SButton from "@/components/c/sButton.vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SFlex from "@/components/c/sFlex.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useLoader } from "@/composables/useLoader";
import { useEventsStore } from "@/stores/events";
import { getEventState } from "@/utils/eventState";

const { eventId } = defineProps<{
  eventId: string;
}>();

const router = useRouter();
const agenda = useEventsStore();
const now = useCurrentTime();

const loading = useLoader();

const event = computed(() => agenda.events.find(({ id }) => id === eventId));

async function load() {
  await loading.run(() => agenda.loadOne(eventId));
}

function openAgenda() {
  router.push({ name: "events" });
}

watch(() => eventId, load, { immediate: true });
</script>

<template>
  <page-container>
    <s-flex :size="20" class="event-view" vertical>
      <s-flex>
        <s-button quaternary size="small" @click="openAgenda()">
          <template #icon>
            <icon-arrow-left />
          </template>
          Tous les événements
        </s-button>
      </s-flex>
      <event-sheet v-if="event" :event="event" :state="getEventState(event, now)" />
      <event-sheet-skeleton v-else-if="loading.loading" />
      <s-empty
        v-else
        :description="
          agenda.failed
            ? 'Impossible de charger cet événement.'
            : 'Cet événement n\'existe pas, ou plus.'
        "
        class="missing">
        <template v-if="agenda.failed" #extra>
          <s-button secondary @click="load()">Réessayer</s-button>
        </template>
      </s-empty>
    </s-flex>
  </page-container>
</template>

<style lang="scss" scoped>
.event-view {
  width: 100%;
  max-width: 72rem;
  margin-inline: auto;

  .missing {
    padding: 4rem 0;
  }
}
</style>
