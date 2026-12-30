<script lang="ts" setup>
import { computed, onMounted } from "vue";
import EventBoard from "@/components/EventBoard.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useLoader } from "@/composables/useLoader";
import { useEventsStore } from "@/stores/events";

const agenda = useEventsStore();
const now = useCurrentTime();

const loading = useLoader();

// Déjà en mémoire, l'agenda s'affiche tout de suite et se met à jour ensuite
const isLoading = computed(() => loading.loading && !agenda.isLoaded);

const upcoming = computed(() =>
  agenda.events
    .filter(({ endsAt }) => new Date(endsAt) > now.value)
    .sort((one, other) => Date.parse(one.startsAt) - Date.parse(other.startsAt))
);
const past = computed(() =>
  agenda.events
    .filter(({ endsAt }) => new Date(endsAt) <= now.value)
    .sort((one, other) => Date.parse(other.startsAt) - Date.parse(one.startsAt))
);

async function load() {
  await loading.run(agenda.load);
}

onMounted(load);
</script>

<template>
  <event-board
    :current="upcoming"
    :failed="agenda.failed && !agenda.isLoaded"
    :loading="isLoading"
    :past="past"
    empty-text="Rien de prévu pour le moment. Repassez bientôt !"
    failed-text="Impossible de charger l'agenda."
    lead="Les prochaines soirées des Starbreakers, à l'heure de chez vous."
    past-title="Événements passés"
    title="Événements"
    @retried="load()" />
</template>
