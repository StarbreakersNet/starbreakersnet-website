<script lang="ts" setup>
import { computed, onMounted } from "vue";
import EventCard from "@/components/EventCard.vue";
import EventCardSkeleton from "@/components/EventCardSkeleton.vue";
import PageContainer from "@/components/PageContainer.vue";
import SButton from "@/components/c/sButton.vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH1 from "@/components/c/sH1.vue";
import SH2 from "@/components/c/sH2.vue";
import SP from "@/components/c/sP.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useLoader } from "@/composables/useLoader";
import { useEventsStore } from "@/stores/events";
import { getEventState } from "@/utils/eventState";

const SKELETON_COUNT = 3;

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
  <page-container>
    <div class="events-view">
      <s-flex :size="16" class="head" vertical>
        <s-h1 class="title">Événements</s-h1>
        <s-p depth="3">Les prochaines soirées des Starbreakers, à l'heure de chez vous.</s-p>
      </s-flex>

      <div v-if="isLoading" class="list">
        <event-card-skeleton v-for="index in SKELETON_COUNT" :key="index" />
      </div>
      <s-empty
        v-else-if="agenda.failed && !agenda.isLoaded"
        description="Impossible de charger l'agenda.">
        <template #extra>
          <s-button secondary @click="load()">Réessayer</s-button>
        </template>
      </s-empty>
      <template v-else>
        <div v-if="upcoming.length" class="list">
          <event-card
            v-for="event in upcoming"
            :key="event.id"
            :event="event"
            :state="getEventState(event, now)" />
        </div>
        <s-empty v-else description="Rien de prévu pour le moment. Repassez bientôt !" />

        <s-flex v-if="past.length" :size="24" class="past" vertical>
          <s-h2>Événements passés</s-h2>
          <div class="list small">
            <event-card
              v-for="event in past"
              :key="event.id"
              :event="event"
              :state="getEventState(event, now)" />
          </div>
        </s-flex>
      </template>
    </div>
  </page-container>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.events-view {
  width: 100%;
  max-width: 72rem;
  margin-inline: auto;

  .head {
    padding: 1.5rem 0 3rem;
  }

  .title {
    font-size: clamp(2.375rem, 5vw, 4rem);
  }

  .list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr));
    gap: 1.5rem;
  }

  .small {
    grid-template-columns: repeat(auto-fill, minmax(min(16rem, 100%), 1fr));
  }

  .past {
    padding-top: 4rem;
  }

  @media (max-width: variables.$sn-phone) {
    .head {
      padding: 1rem 0.5rem 2rem;
    }
  }
}
</style>
