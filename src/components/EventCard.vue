<script lang="ts" setup>
import { IconTrophy } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import EventImage from "@/components/EventImage.vue";
import EventStateTag from "@/components/EventStateTag.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH3 from "@/components/c/sH3.vue";
import SText from "@/components/c/sText.vue";
import type { AgendaEvent, EventState } from "@/types/AgendaEvent";
import { formatDateRange } from "@/utils/dateFormat";
import { describeSeats } from "@/utils/eventSeats";

const { event, state } = defineProps<{
  event: AgendaEvent;
  state: EventState;
}>();

const themeVars = useThemeVars();

const dates = computed(() => formatDateRange(event.startsAt, event.endsAt));
const detail = computed(() => [event.game, event.place].filter(Boolean).join(", "));
</script>

<template>
  <router-link :to="{ name: 'event', params: { eventId: event.id } }" class="event-card">
    <s-card :class="{ faded: state === 'cancelled' }" class="card" hoverable size="small">
      <template #cover>
        <event-image :src="event.imageSrc" />
      </template>
      <template #default>
        <s-flex :size="6" class="texts" vertical>
          <s-flex v-if="state === 'cancelled' || state === 'ongoing'">
            <event-state-tag :state="state" />
          </s-flex>
          <s-text depth="3">{{ dates }}</s-text>
          <s-h3 class="title">{{ event.title }}</s-h3>
          <s-text v-if="detail">{{ detail }}</s-text>
          <s-text v-if="state === 'upcoming'" depth="3">{{ describeSeats(event, state) }}</s-text>
          <s-flex v-if="event.tournament?.winner" :size="8" :wrap="false" class="winner">
            <icon-trophy class="trophy" />
            {{ event.tournament.winner }}
          </s-flex>
        </s-flex>
      </template>
    </s-card>
  </router-link>
</template>

<style lang="scss" scoped>
.event-card {
  display: block;
  color: inherit;
  text-decoration: none;

  .card {
    height: 100%;
    overflow: hidden;
  }

  .faded {
    opacity: 0.7;
  }

  .texts {
    padding-top: 1.125rem;
  }

  .title {
    margin: 0;
  }

  .winner {
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .trophy {
    flex: none;
    color: v-bind("themeVars.primaryColor");
  }
}
</style>
