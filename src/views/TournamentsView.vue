<script lang="ts" setup>
import { computed, onMounted } from "vue";
import EventBoard from "@/components/EventBoard.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useLoader } from "@/composables/useLoader";
import { useTournamentsStore } from "@/stores/tournaments";
import type { AgendaEvent } from "@/types/AgendaEvent";

const tournaments = useTournamentsStore();
const now = useCurrentTime();

const loading = useLoader();

const isLoading = computed(() => loading.loading && !tournaments.isLoaded);

const current = computed(() =>
  tournaments.events
    .filter(event => !isOver(event))
    .sort((one, other) => Date.parse(one.startsAt) - Date.parse(other.startsAt))
);
const results = computed(() =>
  tournaments.events
    .filter(event => isOver(event) && !event.cancelled)
    .sort((one, other) => Date.parse(other.startsAt) - Date.parse(one.startsAt))
);

/** La finale peut être jouée bien avant l'heure de fin annoncée */
function isOver({ endsAt, tournament }: AgendaEvent) {
  return !!tournament?.winner || new Date(endsAt) <= now.value;
}

async function load() {
  await loading.run(tournaments.load);
}

onMounted(load);
</script>

<template>
  <event-board
    :current="current"
    :failed="tournaments.failed && !tournaments.isLoaded"
    :loading="isLoading"
    :past="results"
    empty-text="Pas de tournoi prévu pour le moment. Repassez bientôt !"
    failed-text="Impossible de charger les tournois."
    lead="Montez une équipe ou jouez en solo, et suivez l'arbre jusqu'à la finale."
    past-title="Résultats"
    title="Tournois"
    @retried="load()" />
</template>
