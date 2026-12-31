<script lang="ts" setup>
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
import type { AgendaEvent } from "@/types/AgendaEvent";
import { getEventState } from "@/utils/eventState";

// Page de l'agenda ou des tournois : ce qui vient, puis ce qui est passé
const { loading = false, failed = false } = defineProps<{
  title: string;
  lead: string;
  current: AgendaEvent[];
  /** Quand rien n'est prévu */
  emptyText: string;
  past: AgendaEvent[];
  pastTitle: string;
  loading?: boolean;
  failed?: boolean;
  failedText: string;
}>();

const emit = defineEmits<{
  retried: [];
}>();

const SKELETON_COUNT = 3;

const now = useCurrentTime();
</script>

<template>
  <page-container>
    <div class="event-board">
      <s-flex :size="16" class="head" vertical>
        <s-h1 class="title">{{ title }}</s-h1>
        <s-p depth="3">{{ lead }}</s-p>
      </s-flex>

      <div v-if="loading" class="list">
        <event-card-skeleton v-for="index in SKELETON_COUNT" :key="index" />
      </div>
      <s-empty v-else-if="failed" :description="failedText">
        <template #extra>
          <s-button secondary @click="emit('retried')">Réessayer</s-button>
        </template>
      </s-empty>
      <template v-else>
        <div v-if="current.length" class="list">
          <event-card
            v-for="event in current"
            :key="event.id"
            :event="event"
            :state="getEventState(event, now)" />
        </div>
        <s-empty v-else :description="emptyText" />

        <s-flex v-if="past.length" :size="24" class="past" vertical>
          <s-h2>{{ pastTitle }}</s-h2>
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

.event-board {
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
