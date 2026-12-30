<script lang="ts" setup>
import { IconPlus } from "@tabler/icons-vue";
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import AdminTable from "@/components/AdminTable.vue";
import AnnouncementStateTag from "@/components/AnnouncementStateTag.vue";
import SButton from "@/components/c/sButton.vue";
import STag from "@/components/c/sTag.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { useMediaQuery } from "@/composables/useMediaQuery";
import { ANNOUNCEMENT_STATE_LABELS } from "@/models/AnnouncementStateLabel";
import { PHONE_QUERY } from "@/models/ScreenQuery";
import { useAdminAnnouncementsStore } from "@/stores/adminAnnouncements";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminRowAction } from "@/types/AdminRowAction";
import type { Announcement, AnnouncementState } from "@/types/Announcement";
import { getAnnouncementState } from "@/utils/announcementState";
import { getContentActions } from "@/utils/contentActions";
import { formatDateTime } from "@/utils/dateFormat";
import { matchesSearch } from "@/utils/search";

const COLUMNS: AdminColumn[] = [
  { key: "text", title: "Annonce", minWidth: 280, main: true },
  { key: "startsAt", title: "Début", width: 190 },
  { key: "endsAt", title: "Fin", width: 190 },
  { key: "state", title: "État", width: 125, main: true },
];

const STATES = Object.keys(ANNOUNCEMENT_STATE_LABELS) as AnnouncementState[];

const router = useRouter();
const adminAnnouncements = useAdminAnnouncementsStore();
const confirm = useConfirm();
const now = useCurrentTime();
const isPhone = useMediaQuery(PHONE_QUERY);
const { query, update } = useListQuery({ search: "", view: "all" });

const loading = useLoader();
const saving = useLoader();

// Déjà en mémoire, la liste s'affiche tout de suite et se met à jour ensuite
const isLoading = computed(() => loading.loading && !adminAnnouncements.announcements.length);

const views = computed(() => [
  {
    value: "all",
    label: "Toutes",
    count: isLoading.value ? undefined : adminAnnouncements.announcements.length,
  },
  ...STATES.map(state => ({
    value: state,
    label: ANNOUNCEMENT_STATE_LABELS[state].plural,
    count: isLoading.value ? undefined : countState(state),
  })),
]);

const rows = computed(() =>
  adminAnnouncements.announcements.filter(
    announcement =>
      matchesSearch(announcement.text, query.value.search) &&
      (query.value.view === "all" || getState(announcement) === query.value.view)
  )
);

function getState(announcement: Announcement) {
  return getAnnouncementState(announcement, now.value);
}

function countState(state: AnnouncementState) {
  return adminAnnouncements.announcements.filter(item => getState(item) === state).length;
}

function describeOnPhone({ important, startsAt }: Announcement) {
  const start = formatDateTime(startsAt);

  return important ? `Importante, ${start}` : start;
}

function getLink({ id }: Announcement) {
  return { name: "admin-announcement", params: { announcementId: id } };
}

function getActions({ published }: Announcement) {
  return getContentActions({ published, removable: true });
}

async function removeAnnouncement(announcement: Announcement) {
  const confirmed = await confirm({
    title: "Supprimer cette annonce ?",
    content: `"${announcement.text}" sera supprimée définitivement.`,
    action: "Supprimer",
    danger: true,
  });

  if (confirmed) {
    await saving.run(() => adminAnnouncements.remove(announcement));
  }
}

async function handleAction({ key, row: announcement }: AdminRowAction<Announcement>) {
  switch (key) {
    case "edit":
      await router.push(getLink(announcement));
      break;
    case "publish":
      await saving.run(() =>
        adminAnnouncements.setPublished(announcement, !announcement.published)
      );
      break;
    case "remove":
      await removeAnnouncement(announcement);
      break;
  }
}

function createAnnouncement() {
  router.push({ name: "admin-announcement-new" });
}

async function load() {
  await loading.run(adminAnnouncements.load);
}

onMounted(load);
</script>

<template>
  <admin-page
    detail="Une seule à la fois en haut de l'accueil : une importante d'abord, puis la plus récente."
    title="Annonces">
    <template #actions>
      <s-button type="primary" @click="createAnnouncement()">
        <template #icon>
          <icon-plus />
        </template>
        Écrire une annonce
      </s-button>
    </template>
    <template #default>
      <admin-table
        :busy="saving.loading"
        :columns="COLUMNS"
        :failed="adminAnnouncements.failed"
        :loading="isLoading"
        :row-actions="getActions"
        :row-link="getLink"
        :rows="rows"
        :search="query.search"
        :view="query.view"
        :views="views"
        empty-text="Aucune annonce ici."
        search-placeholder="Texte"
        @action="handleAction($event)"
        @retried="load()"
        @update:search="update({ search: $event })"
        @update:view="update({ view: $event })">
        <template #cell-text="{ row }">
          <admin-record
            :phone-detail="describeOnPhone(row)"
            :title="row.text"
            :to="getLink(row)">
            <template v-if="row.important && !isPhone" #extra>
              <s-tag :bordered="false" size="small" type="warning">Importante</s-tag>
            </template>
          </admin-record>
        </template>
        <template #cell-startsAt="{ row }">{{ formatDateTime(row.startsAt) }}</template>
        <template #cell-endsAt="{ row }">
          {{ row.endsAt ? formatDateTime(row.endsAt) : "Sans fin" }}
        </template>
        <template #cell-state="{ row }">
          <announcement-state-tag :state="getState(row)" />
        </template>
      </admin-table>
    </template>
  </admin-page>
</template>
