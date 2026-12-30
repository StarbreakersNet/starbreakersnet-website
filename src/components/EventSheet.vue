<script lang="ts" setup>
import {
  IconCalendarEvent,
  IconDeviceGamepad2,
  IconMapPin,
  IconTournament,
  IconTrophy,
  IconUsers,
  type Icon,
} from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import EventImage from "@/components/EventImage.vue";
import EventStateTag from "@/components/EventStateTag.vue";
import SAlert from "@/components/c/sAlert.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH1 from "@/components/c/sH1.vue";
import SP from "@/components/c/sP.vue";
import SText from "@/components/c/sText.vue";
import type { AgendaEvent, EventState } from "@/types/AgendaEvent";
import { formatDateRange, formatDateTime } from "@/utils/dateFormat";
import { describeSeats } from "@/utils/eventSeats";
import { localTimezone, timezoneCity } from "@/utils/timezone";
import { describeFormat, getClosingDate } from "@/utils/tournament";

interface Fact {
  key: string;
  icon: Icon;
  text: string;
  detail?: string;
}

// La fiche d'un événement, telle que la voient les visiteurs et l'aperçu du back office
const { event, state } = defineProps<{
  event: AgendaEvent;
  state: EventState;
}>();

defineSlots<{
  /** Sous les dates, le lieu et les places */
  actions?(): unknown;
  /** Sous la description */
  members?(): unknown;
  /** En bas, sur toute la largeur */
  wide?(): unknown;
}>();

const themeVars = useThemeVars();

const facts = computed<Fact[]>(() => [
  {
    key: "dates",
    icon: IconCalendarEvent,
    text: formatDateRange(event.startsAt, event.endsAt),
    detail: `Fuseau horaire : ${timezoneCity(localTimezone())}`,
  },
  ...(event.game ? [{ key: "game", icon: IconDeviceGamepad2, text: event.game }] : []),
  ...(event.tournament
    ? [{ key: "format", icon: IconTournament, text: describeFormat(event.tournament) }]
    : []),
  ...(event.tournament?.winner
    ? [{ key: "winner", icon: IconTrophy, text: `Vainqueur : ${event.tournament.winner}` }]
    : []),
  ...(event.place ? [{ key: "place", icon: IconMapPin, text: event.place }] : []),
  {
    key: "seats",
    icon: IconUsers,
    text: describeSeats(event, state),
    detail:
      event.tournament && !event.tournament.drawn && state === "upcoming"
        ? `Inscriptions jusqu'au ${formatDateTime(getClosingDate(event))}`
        : undefined,
  },
]);
</script>

<template>
  <article class="event-sheet">
    <event-image :src="event.imageSrc" class="image" />
    <s-flex :size="12" class="head" vertical>
      <s-flex v-if="state !== 'upcoming' && state !== 'draft'">
        <event-state-tag :state="state" />
      </s-flex>
      <s-h1 class="title">{{ event.title }}</s-h1>
    </s-flex>
    <s-card class="facts" size="small">
      <s-flex :size="18" vertical>
        <s-flex v-for="{ key, icon, text, detail } in facts" :key="key" :size="12" :wrap="false">
          <component :is="icon" class="icon" />
          <div>
            {{ text }}
            <s-text v-if="detail" class="detail" depth="3" tag="div">{{ detail }}</s-text>
          </div>
        </s-flex>
        <slot name="actions" />
      </s-flex>
    </s-card>
    <s-flex :size="20" class="content" vertical>
      <s-alert v-if="state === 'cancelled'" type="error">
        <template #default>Cet événement est annulé.</template>
      </s-alert>
      <s-p v-if="event.description" class="description">{{ event.description }}</s-p>
      <slot name="members" />
    </s-flex>
    <div v-if="$slots.wide" class="wide">
      <slot name="wide" />
    </div>
  </article>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.event-sheet {
  display: grid;
  grid-template-areas:
    "image image"
    "head facts"
    "content facts"
    "wide wide";
  grid-template-rows: auto auto 1fr auto;
  grid-template-columns: minmax(0, 1fr) minmax(0, 22rem);
  gap: 1.5rem 3rem;
  width: 100%;

  .image {
    grid-area: image;
    aspect-ratio: 21 / 9;
    border-radius: v-bind("themeVars.borderRadiusLarge");
  }

  .head {
    grid-area: head;
    padding-top: 0.75rem;
  }

  .title {
    font-size: clamp(2rem, 4vw, 3.25rem);
    overflow-wrap: anywhere;
  }

  .facts {
    grid-area: facts;
    align-self: start;
  }

  .icon {
    flex: none;
    color: v-bind("themeVars.primaryColor");
  }

  .detail {
    font-size: 0.875rem;
  }

  .content {
    grid-area: content;
  }

  .wide {
    grid-area: wide;
    padding-top: 1rem;
  }

  .description {
    max-width: 44rem;
    white-space: pre-line;
    overflow-wrap: anywhere;
    text-wrap: pretty;
  }

  @media (max-width: variables.$sn-tablet) {
    grid-template-areas: "image" "head" "facts" "content" "wide";
    grid-template-rows: none;
    grid-template-columns: minmax(0, 1fr);

    .image {
      aspect-ratio: 16 / 9;
    }

    .head,
    .content,
    .wide {
      padding-inline: 0.5rem;
    }
  }
}
</style>
