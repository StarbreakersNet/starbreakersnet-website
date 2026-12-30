<script lang="ts" setup>
import { IconCheck, IconEye, IconTrash } from "@tabler/icons-vue";
import type { DropdownOption } from "naive-ui";
import { computed, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import AdminTable from "@/components/AdminTable.vue";
import GalleryStatusTag from "@/components/GalleryStatusTag.vue";
import GalleryThumbnail from "@/components/GalleryThumbnail.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { GALLERY_STATUS_LABELS } from "@/models/GalleryStatusLabel";
import { GALLERY_PAGE_SIZE, useAdminGalleryStore } from "@/stores/adminGallery";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminRowAction } from "@/types/AdminRowAction";
import type { GalleryItem, GalleryStatus } from "@/types/GalleryItem";
import { formatDate, formatRelativeDate } from "@/utils/dateFormat";
import { renderIcon } from "@/utils/icons";

const COLUMNS: AdminColumn[] = [
  {
    key: "title",
    title: "Média",
    minWidth: 280,
    main: true,
    media: { width: "4.5rem", height: "2.5rem" },
  },
  { key: "game", title: "Jeu", width: 190 },
  { key: "author", title: "Auteur", width: 160 },
  { key: "createdAt", title: "Envoyé", width: 150 },
  { key: "status", title: "État", width: 125, main: true },
];

const STATUSES = Object.keys(GALLERY_STATUS_LABELS) as GalleryStatus[];

const router = useRouter();
const adminGallery = useAdminGalleryStore();
const confirm = useConfirm();
const { query, update } = useListQuery({ search: "", view: "pending", page: "1" });

const loading = useLoader();
const saving = useLoader();

const views = computed(() =>
  STATUSES.map(status => ({
    value: status,
    label: GALLERY_STATUS_LABELS[status].plural,
    count: adminGallery.counts?.[status],
  }))
);

async function refresh() {
  const { search, view, page } = query.value;

  await Promise.all([
    adminGallery.load({ search, status: view as GalleryStatus, page: Number(page) }),
    adminGallery.loadCounts(),
  ]);
}

async function load() {
  await loading.run(refresh);
}

function getLink({ id }: GalleryItem) {
  return { name: "admin-gallery-item", params: { itemId: id } };
}

function getActions({ status }: GalleryItem): DropdownOption[] {
  return [
    { key: "open", label: "Ouvrir la fiche", icon: () => renderIcon(IconEye) },
    ...(status === "pending"
      ? [{ key: "publish", label: "Publier", icon: () => renderIcon(IconCheck) }]
      : []),
    ...(status === "refused"
      ? [{ key: "remove", label: "Supprimer", icon: () => renderIcon(IconTrash) }]
      : []),
  ];
}

async function removeItem(item: GalleryItem) {
  const confirmed = await confirm({
    title: "Supprimer cet envoi ?",
    content: `Son auteur ne verra plus "${item.title}" ni le motif du refus.`,
    action: "Supprimer",
    danger: true,
  });

  if (confirmed) {
    await adminGallery.remove(item);
  }
}

async function handleAction({ key, row: item }: AdminRowAction<GalleryItem>) {
  switch (key) {
    case "open":
      await router.push(getLink(item));
      break;
    case "publish":
      await saving.run(() => adminGallery.publish(item, item));
      await refresh();
      break;
    case "remove":
      await removeItem(item);
      await refresh();
      break;
  }
}

watch(query, (value, previous) => {
  if (JSON.stringify(value) !== JSON.stringify(previous)) {
    load();
  }
});

onMounted(async () => {
  await load();
  await adminGallery.removeLeftovers();
});
</script>

<template>
  <admin-page
    detail="Rien n'est public avant d'être validé ici. La galerie est sur /galerie."
    title="Galerie">
    <admin-table
      :busy="saving.loading"
      :columns="COLUMNS"
      :failed="adminGallery.failed"
      :loading="loading.loading"
      :page="Number(query.page)"
      :page-size="GALLERY_PAGE_SIZE"
      :row-actions="getActions"
      :row-link="getLink"
      :rows="adminGallery.items"
      :search="query.search"
      :total="adminGallery.total"
      :view="query.view"
      :views="views"
      empty-text="Rien ici."
      search-placeholder="Titre, jeu ou auteur"
      @action="handleAction($event)"
      @retried="load()"
      @update:page="update({ page: String($event) })"
      @update:search="update({ search: $event })"
      @update:view="update({ view: $event })">
      <template #cell-title="{ row }">
        <admin-record
          :phone-detail="`${row.author.username}, ${formatDate(row.createdAt)}`"
          :title="row.title"
          :to="getLink(row)">
          <template #media>
            <gallery-thumbnail :item="row" class="thumbnail" />
          </template>
        </admin-record>
      </template>
      <template #cell-game="{ row }">{{ row.game || "Non précisé" }}</template>
      <template #cell-author="{ row }">{{ row.author.username }}</template>
      <template #cell-createdAt="{ row }">{{ formatRelativeDate(row.createdAt) }}</template>
      <template #cell-status="{ row }">
        <gallery-status-tag :status="row.status" />
      </template>
    </admin-table>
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
