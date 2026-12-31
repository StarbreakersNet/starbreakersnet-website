<script lang="ts" setup>
import { IconArrowLeft } from "@tabler/icons-vue";
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import EventMembers from "@/components/EventMembers.vue";
import EventRegistration from "@/components/EventRegistration.vue";
import EventSheet from "@/components/EventSheet.vue";
import EventSheetSkeleton from "@/components/EventSheetSkeleton.vue";
import PageContainer from "@/components/PageContainer.vue";
import SButton from "@/components/c/sButton.vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SFlex from "@/components/c/sFlex.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useLoader } from "@/composables/useLoader";
import { useEventsStore } from "@/stores/events";
import { useUserStore } from "@/stores/user";
import type { EventMember } from "@/types/EventMember";
import { getEventState } from "@/utils/eventState";

const { eventId } = defineProps<{
  eventId: string;
}>();

const router = useRouter();
const agenda = useEventsStore();
const user = useUserStore();
const now = useCurrentTime();

const loading = useLoader();
const saving = useLoader();

const event = computed(() => agenda.events.find(({ id }) => id === eventId));
const members = ref<EventMember[]>();

async function load() {
  await loading.run(() => agenda.loadOne(eventId));
}

async function loadMembers() {
  if (user.infos.connected) {
    members.value = (await agenda.fetchMembers(eventId)) ?? [];
  }
}

async function changeRegistration(change: (eventId: string) => Promise<void>) {
  await saving.run(async () => {
    await change(eventId);
    await Promise.all([agenda.loadOne(eventId), loadMembers()]);
  });
}

function openAgenda() {
  router.push({ name: "events" });
}

watch(() => eventId, load, { immediate: true });
watch([() => eventId, () => user.infos.connected], loadMembers, { immediate: true });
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
      <event-sheet v-if="event" :event="event" :state="getEventState(event, now)">
        <template #actions>
          <event-registration
            :event="event"
            :members="members"
            :saving="saving.loading"
            :state="getEventState(event, now)"
            @registered="changeRegistration(agenda.register)"
            @unregistered="changeRegistration(agenda.unregister)" />
        </template>
        <template v-if="user.infos.connected" #members>
          <event-members :members="members" />
        </template>
      </event-sheet>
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
