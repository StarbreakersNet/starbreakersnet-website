<script lang="ts" setup>
import { IconBan, IconCopy, IconPlus, IconRestore, IconTournament } from "@tabler/icons-vue";
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import AdminTable from "@/components/AdminTable.vue";
import EventImage from "@/components/EventImage.vue";
import EventStateTag from "@/components/EventStateTag.vue";
import SButton from "@/components/c/sButton.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { useAdminEventsStore } from "@/stores/adminEvents";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminRowAction } from "@/types/AdminRowAction";
import type { AgendaEvent, EventState } from "@/types/AgendaEvent";
import { getContentActions } from "@/utils/contentActions";
import { formatDate, formatDateTime } from "@/utils/dateFormat";
import { getEventState } from "@/utils/eventState";
import { renderIcon } from "@/utils/icons";
import { matchesSearch } from "@/utils/search";

const COLUMNS: AdminColumn[] = [
  { key: "title", title: "Événement", minWidth: 280, main: true },
  { key: "startsAt", title: "Début", width: 190 },
  { key: "place", title: "Lieu", width: 190 },
  { key: "seats", title: "Inscrits", width: 110 },
  { key: "state", title: "État", width: 125, main: true },
];

const VIEWS: { value: string; label: string; states?: EventState[] }[] = [
  { value: "all", label: "Tous" },
  { value: "upcoming", label: "À venir", states: ["upcoming", "ongoing"] },
  { value: "draft", label: "Brouillons", states: ["draft"] },
  { value: "ended", label: "Terminés", states: ["ended"] },
  { value: "cancelled", label: "Annulés", states: ["cancelled"] },
];

const router = useRouter();
const adminEvents = useAdminEventsStore();
const confirm = useConfirm();
const now = useCurrentTime();
const { query, update } = useListQuery({ search: "", view: "all" });

const loading = useLoader();
const saving = useLoader();

// Déjà en mémoire, la liste s'affiche tout de suite et se met à jour ensuite
const isLoading = computed(() => loading.loading && !adminEvents.events.length);

const views = computed(() =>
  VIEWS.map(({ value, label, states }) => ({
    value,
    label,
    count: isLoading.value ? undefined : filterByState(states).length,
  }))
);

const rows = computed(() => {
  const view = VIEWS.find(({ value }) => value === query.value.view);

  return filterByState(view?.states).filter(({ title, game, place }) =>
    matchesSearch(`${title} ${game} ${place}`, query.value.search)
  );
});

function getState(event: AgendaEvent) {
  return getEventState(event, now.value);
}

function filterByState(states?: EventState[]) {
  return adminEvents.events.filter(event => !states || states.includes(getState(event)));
}

function getLink({ id }: AgendaEvent) {
  return { name: "admin-event", params: { eventId: id } };
}

function describeRegistered({ registeredCount, seats, tournament }: AgendaEvent) {
  if (tournament) {
    return `${tournament.teamCount} / ${tournament.teamsMax}`;
  }
  return seats === null ? registeredCount : `${registeredCount} / ${seats}`;
}

function getActions({ published, cancelled, tournament }: AgendaEvent) {
  return getContentActions({
    published,
    removable: true,
    extra: [
      ...(tournament
        ? [
            {
              key: "tournament",
              label: "Équipes et arbre",
              icon: () => renderIcon(IconTournament),
            },
          ]
        : []),
      { key: "copy", label: "Dupliquer", icon: () => renderIcon(IconCopy) },
      {
        key: "cancel",
        label: cancelled ? "Rétablir" : "Annuler",
        icon: () => renderIcon(cancelled ? IconRestore : IconBan),
      },
    ],
  });
}

async function cancelEvent(event: AgendaEvent) {
  const confirmed = await confirm({
    title: "Annuler cet événement ?",
    content: `La fiche de "${event.title}" reste en ligne, marquée annulée.`,
    action: "Annuler l'événement",
    cancel: "Retour",
    danger: true,
  });

  if (confirmed) {
    await saving.run(() => adminEvents.updateEvent(event, { cancelled: true }));
  }
}

async function removeEvent(event: AgendaEvent) {
  const confirmed = await confirm({
    title: "Supprimer cet événement ?",
    content: `"${event.title}" sera supprimé définitivement, avec son image et ses inscriptions.`,
    action: "Supprimer",
    danger: true,
  });

  if (confirmed) {
    await saving.run(() => adminEvents.remove(event));
  }
}

async function toggleCancelled(event: AgendaEvent) {
  if (event.cancelled) {
    await saving.run(() => adminEvents.updateEvent(event, { cancelled: false }));
  } else {
    await cancelEvent(event);
  }
}

async function handleAction({ key, row: event }: AdminRowAction<AgendaEvent>) {
  switch (key) {
    case "edit":
      await router.push(getLink(event));
      break;
    case "publish":
      await saving.run(() => adminEvents.updateEvent(event, { published: !event.published }));
      break;
    case "tournament":
      await router.push({ name: "admin-tournament", params: { eventId: event.id } });
      break;
    case "copy":
      await router.push({ name: "admin-event-new", query: { copie: event.id } });
      break;
    case "cancel":
      await toggleCancelled(event);
      break;
    case "remove":
      await removeEvent(event);
      break;
  }
}

function createEvent() {
  router.push({ name: "admin-event-new" });
}

async function load() {
  await loading.run(adminEvents.load);
}

onMounted(load);
</script>

<template>
  <admin-page detail="L'agenda du site, sur /evenements." title="Événements">
    <template #actions>
      <s-button type="primary" @click="createEvent()">
        <template #icon>
          <icon-plus />
        </template>
        Créer un événement
      </s-button>
    </template>
    <template #default>
      <admin-table
        :busy="saving.loading"
        :columns="COLUMNS"
        :failed="adminEvents.failed"
        :loading="isLoading"
        :row-actions="getActions"
        :row-link="getLink"
        :rows="rows"
        :search="query.search"
        :view="query.view"
        :views="views"
        empty-text="Aucun événement ici."
        search-placeholder="Titre, jeu ou lieu"
        @action="handleAction($event)"
        @retried="load()"
        @update:search="update({ search: $event })"
        @update:view="update({ view: $event })">
        <template #cell-title="{ row }">
          <admin-record
            :detail="row.game"
            :phone-detail="formatDate(row.startsAt)"
            :title="row.title"
            :to="getLink(row)">
            <template #media>
              <event-image :src="row.imageSrc" class="thumbnail" />
            </template>
          </admin-record>
        </template>
        <template #cell-startsAt="{ row }">{{ formatDateTime(row.startsAt) }}</template>
        <template #cell-place="{ row }">{{ row.place || "Non précisé" }}</template>
        <template #cell-seats="{ row }">{{ describeRegistered(row) }}</template>
        <template #cell-state="{ row }">
          <event-state-tag :state="getState(row)" />
        </template>
      </admin-table>
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.thumbnail {
  flex: none;
  width: 4.5rem;
  border-radius: 0.375rem;

  @media (max-width: variables.$sn-phone) {
    width: 3rem;
  }
}
</style>
