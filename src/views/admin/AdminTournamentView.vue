<script lang="ts" setup>
import { IconPencil, IconTrash } from "@tabler/icons-vue";
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import AdminTournamentTeams from "@/components/AdminTournamentTeams.vue";
import CardSkeleton from "@/components/CardSkeleton.vue";
import MatchResultModal from "@/components/MatchResultModal.vue";
import TournamentBracket from "@/components/TournamentBracket.vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useLoader } from "@/composables/useLoader";
import { useAdminEventsStore } from "@/stores/adminEvents";
import { useAdminTournamentsStore } from "@/stores/adminTournaments";
import { useTournamentsStore } from "@/stores/tournaments";
import type { MatchResult, TournamentMatch, TournamentTeam } from "@/types/Tournament";
import { describeFormat, describeTeams, isResultEditable } from "@/utils/tournament";

const { eventId } = defineProps<{
  eventId: string;
}>();

const router = useRouter();
const adminEvents = useAdminEventsStore();
const adminTournaments = useAdminTournamentsStore();
const tournaments = useTournamentsStore();
const confirm = useConfirm();

const loading = useLoader();
const saving = useLoader();

const teams = ref<TournamentTeam[]>([]);
const matches = ref<TournamentMatch[]>([]);
const openedMatch = ref<TournamentMatch>();
const showResultModal = ref(false);

const event = computed(() => adminEvents.events.find(({ id }) => id === eventId));
const tournament = computed(() => event.value?.tournament);

const detail = computed(() =>
  tournament.value
    ? `${describeFormat(tournament.value)}. ${describeTeams(tournament.value, "upcoming")}.`
    : ""
);

async function load() {
  const [, foundTeams, foundMatches] = await Promise.all([
    adminEvents.load(),
    tournaments.fetchTeams(eventId),
    tournaments.fetchMatches(eventId),
  ]);

  teams.value = foundTeams ?? [];
  matches.value = foundMatches;
}

async function change(task: () => Promise<void>) {
  await saving.run(async () => {
    await task();
    await load();
  });
}

async function draw(teamIds: string[]) {
  const confirmed = await confirm({
    title: "Créer l'arbre ?",
    content: `${teamIds.length} inscrits, dans cet ordre. Les inscriptions se ferment, et les équipes ne changent plus.`,
    action: "Créer l'arbre",
  });

  if (confirmed) {
    await change(() => adminTournaments.draw(eventId, teamIds));
  }
}

async function clearDraw() {
  const confirmed = await confirm({
    title: "Supprimer l'arbre ?",
    content:
      "Tous les scores seront perdus. Les équipes restent, et les inscriptions reprennent si leur date n'est pas passée.",
    action: "Supprimer l'arbre",
    danger: true,
  });

  if (confirmed) {
    await change(() => adminTournaments.clearDraw(eventId));
  }
}

async function removeTeam({ id, name }: TournamentTeam) {
  const confirmed = await confirm({
    title: `Retirer ${name} ?`,
    content: "Une nouvelle inscription reste possible jusqu'à la fin des inscriptions.",
    action: "Retirer",
    danger: true,
  });

  if (confirmed) {
    await change(() => adminTournaments.removeTeam(id));
  }
}

function openMatch(match: TournamentMatch) {
  openedMatch.value = match;
  showResultModal.value = true;
}

async function saveResult({ id }: TournamentMatch, result: MatchResult) {
  await saving.run(async () => {
    if (await adminTournaments.setResult(id, result)) {
      showResultModal.value = false;
      matches.value = await tournaments.fetchMatches(eventId);
    }
  });
}

function openEvent() {
  router.push({ name: "admin-event", params: { eventId } });
}

onMounted(() => loading.run(load));
</script>

<template>
  <admin-page
    :detail="detail"
    :loading="loading.loading && !event"
    :title="event?.title ?? 'Tournoi'">
    <template v-if="tournament" #actions>
      <s-button v-if="matches.length" :loading="saving.loading" secondary @click="clearDraw()">
        <template #icon>
          <icon-trash />
        </template>
        Supprimer l'arbre
      </s-button>
      <s-button secondary @click="openEvent()">
        <template #icon>
          <icon-pencil />
        </template>
        Modifier l'événement
      </s-button>
    </template>
    <template #default>
      <card-skeleton v-if="loading.loading" :fields="4" class="teams" />
      <s-alert v-else-if="!tournament" type="warning">
        <template #default>Ce tournoi n'existe pas, ou plus.</template>
      </s-alert>
      <tournament-bracket v-else-if="matches.length" :matches="matches" :teams="teams">
        <template #action="{ match }">
          <s-button
            v-if="isResultEditable(match, matches)"
            :tooltip="match.winner ? 'Modifier le résultat' : 'Saisir le résultat'"
            quaternary
            size="small"
            @click="openMatch(match)">
            <template #icon>
              <icon-pencil />
            </template>
          </s-button>
        </template>
      </tournament-bracket>
      <admin-tournament-teams
        v-else
        :busy="saving.loading"
        :teams="teams"
        :tournament="tournament"
        class="teams"
        @drawn="draw($event)"
        @player-removed="change(() => tournaments.removePlayer($event))"
        @team-removed="removeTeam($event)" />
      <match-result-modal
        v-if="openedMatch"
        v-model:show="showResultModal"
        :loading="saving.loading"
        :match="openedMatch"
        :teams="teams"
        @saved="saveResult(openedMatch, $event)" />
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
.teams {
  max-width: 48rem;
}
</style>
