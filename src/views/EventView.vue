<script lang="ts" setup>
import { IconArrowLeft } from "@tabler/icons-vue";
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import EventMembers from "@/components/EventMembers.vue";
import EventRegistration from "@/components/EventRegistration.vue";
import EventSheet from "@/components/EventSheet.vue";
import EventSheetSkeleton from "@/components/EventSheetSkeleton.vue";
import PageContainer from "@/components/PageContainer.vue";
import SuccessBurst from "@/components/SuccessBurst.vue";
import TournamentRegistration from "@/components/TournamentRegistration.vue";
import TournamentTeams from "@/components/TournamentTeams.vue";
import TournamentTree from "@/components/TournamentTree.vue";
import SButton from "@/components/c/sButton.vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SFlex from "@/components/c/sFlex.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useLoader } from "@/composables/useLoader";
import { useEventsStore } from "@/stores/events";
import { useTournamentsStore } from "@/stores/tournaments";
import { useUserStore } from "@/stores/user";
import type { EventMember } from "@/types/EventMember";
import type { TournamentMatch, TournamentTeam } from "@/types/Tournament";
import { getEventState } from "@/utils/eventState";

const { eventId } = defineProps<{
  eventId: string;
}>();

const router = useRouter();
const agenda = useEventsStore();
const tournaments = useTournamentsStore();
const user = useUserStore();
const now = useCurrentTime();

const loading = useLoader();
const saving = useLoader();

const event = computed(() => agenda.events.find(({ id }) => id === eventId));
const members = ref<EventMember[]>();
const teams = ref<TournamentTeam[]>();
const matches = ref<TournamentMatch[]>();
const signups = ref(0);

const isRegistered = computed(() =>
  [...(members.value ?? []), ...(teams.value ?? [])].some(({ mine }) => mine)
);

async function load() {
  await loading.run(() => agenda.loadOne(eventId));
}

/** Les inscrits d'un événement ordinaire, ou les équipes d'un tournoi */
async function loadRegistered() {
  if (event.value?.tournament) {
    const [foundTeams, foundMatches] = await Promise.all([
      tournaments.fetchTeams(eventId),
      event.value.tournament.drawn ? tournaments.fetchMatches(eventId) : [],
    ]);

    teams.value = foundTeams ?? [];
    matches.value = foundMatches;
  } else if (event.value && user.infos.connected) {
    members.value = (await agenda.fetchMembers(eventId)) ?? [];
  }
}

async function changeRegistration(change: () => Promise<void>) {
  const wasRegistered = isRegistered.value;

  await saving.run(async () => {
    await change();
    await Promise.all([agenda.loadOne(eventId), loadRegistered()]);
  });

  if (isRegistered.value && !wasRegistered) {
    signups.value++;
  }
}

function openAgenda() {
  router.push({ name: "events" });
}

watch(() => eventId, load, { immediate: true });
watch(
  [() => event.value?.id, () => !!event.value?.tournament, () => user.infos.connected],
  loadRegistered,
  { immediate: true }
);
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
          <success-burst :count="signups">
            <tournament-registration
              v-if="event.tournament"
              :event="event"
              :now="now"
              :saving="saving.loading"
              :state="getEventState(event, now)"
              :teams="teams"
              :tournament="event.tournament"
              @player-removed="changeRegistration(() => tournaments.removePlayer($event))"
              @team-created="changeRegistration(() => tournaments.createTeam(eventId, $event))"
              @team-joined="changeRegistration(() => tournaments.joinTeam(eventId, $event))" />
            <event-registration
              v-else
              :event="event"
              :members="members"
              :saving="saving.loading"
              :state="getEventState(event, now)"
              @registered="changeRegistration(() => agenda.register(eventId))"
              @unregistered="changeRegistration(() => agenda.unregister(eventId))" />
          </success-burst>
        </template>
        <template v-if="!event.tournament && user.infos.connected" #members>
          <event-members :members="members" />
        </template>
        <template v-if="event.tournament" #wide>
          <tournament-tree v-if="event.tournament.drawn" :matches="matches" :teams="teams" />
          <tournament-teams
            :editable="getEventState(event, now) === 'upcoming' && !event.tournament.drawn"
            :teams="teams"
            :tournament="event.tournament"
            @player-removed="changeRegistration(() => tournaments.removePlayer($event))" />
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
