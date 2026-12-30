<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import AdminTable from "@/components/AdminTable.vue";
import PublishedTag from "@/components/PublishedTag.vue";
import SlideThumbnail from "@/components/SlideThumbnail.vue";
import SButton from "@/components/c/sButton.vue";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { SLIDE_LAYOUT_LABELS } from "@/models/SlideLayoutLabel";
import { useAdminSlidesStore } from "@/stores/adminSlides";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminRowAction } from "@/types/AdminRowAction";
import type { AdminSlide } from "@/types/AdminSlide";
import { getContentActions } from "@/utils/contentActions";
import { matchesSearch } from "@/utils/search";

const COLUMNS: AdminColumn[] = [
  {
    key: "title",
    title: "Diapo",
    minWidth: 280,
    main: true,
    media: { width: "4.5rem", height: "2.8125rem" },
  },
  { key: "layout", title: "Disposition", width: 150 },
  { key: "actions", title: "Boutons", minWidth: 180 },
  { key: "published", title: "État", width: 110, main: true },
];

const adminSlides = useAdminSlidesStore();
const { query, update } = useListQuery({ search: "", view: "all" });

const loading = useLoader();
const saving = useLoader();
const selection = ref<string[]>([]);

// Déjà en mémoire, la liste s'affiche tout de suite et se met à jour ensuite
const isLoading = computed(() => loading.loading && !adminSlides.slides.length);

const views = computed(() => {
  const online = adminSlides.slides.filter(({ published }) => published).length;

  return [
    {
      value: "all",
      label: "Toutes",
      count: isLoading.value ? undefined : adminSlides.slides.length,
    },
    { value: "online", label: "En ligne", count: isLoading.value ? undefined : online },
    {
      value: "hidden",
      label: "Masquées",
      count: isLoading.value ? undefined : adminSlides.slides.length - online,
    },
  ];
});

const rows = computed(() =>
  adminSlides.slides.filter(
    ({ title, published }) =>
      matchesSearch(title, query.value.search) &&
      (query.value.view === "all" || published === (query.value.view === "online"))
  )
);

// Déplacer une ligne n'a de sens que dans la liste complète
const isComplete = computed(() => rows.value.length === adminSlides.slides.length);

function getActions(slide: AdminSlide) {
  const index = adminSlides.slides.indexOf(slide);

  return getContentActions({
    published: slide.published,
    first: index === 0 || !isComplete.value,
    last: index === adminSlides.slides.length - 1 || !isComplete.value,
  });
}

async function handleAction({ key, row: slide }: AdminRowAction<AdminSlide>) {
  const index = adminSlides.slides.indexOf(slide);

  switch (key) {
    case "publish":
      await saving.run(() => adminSlides.setPublished(slide, !slide.published));
      break;
    case "up":
      await adminSlides.move(index, index - 1);
      break;
    case "down":
      await adminSlides.move(index, index + 1);
      break;
  }
}

async function publishSelection(published: boolean) {
  const slides = adminSlides.slides.filter(({ id }) => selection.value.includes(id));

  await saving.run(() =>
    Promise.all(slides.map(slide => adminSlides.setPublished(slide, published)))
  );
  selection.value = [];
}

async function load() {
  await loading.run(adminSlides.load);
}

onMounted(load);
</script>

<template>
  <admin-page detail="Les diapos de l'accueil, dans l'ordre où elles défilent." title="Carrousel">
    <template #default>
      <admin-table
        v-model:selection="selection"
        :columns="COLUMNS"
        :failed="adminSlides.failed"
        :busy="saving.loading"
        :loading="isLoading"
        :reorderable="isComplete"
        :row-actions="getActions"
        :rows="rows"
        :search="query.search"
        :view="query.view"
        :views="views"
        empty-text="Aucune diapo ici."
        search-placeholder="Titre"
        selectable
        @action="handleAction($event)"
        @moved="adminSlides.move($event.from, $event.to)"
        @retried="load()"
        @update:search="update({ search: $event })"
        @update:view="update({ view: $event })">
        <template #bulk>
          <s-button secondary size="small" @click="publishSelection(true)">
            Mettre en ligne
          </s-button>
          <s-button secondary size="small" @click="publishSelection(false)">Masquer</s-button>
        </template>
        <template #cell-title="{ row }">
          <admin-record :phone-detail="SLIDE_LAYOUT_LABELS[row.layout]" :title="row.title">
            <template #media>
              <div :class="{ hidden: !row.published }" class="thumbnail">
                <slide-thumbnail :slide="row" />
              </div>
            </template>
          </admin-record>
        </template>
        <template #cell-layout="{ row }">{{ SLIDE_LAYOUT_LABELS[row.layout] }}</template>
        <template #cell-actions="{ row }">
          {{ row.actions.map(({ label }) => label).join(", ") || "Aucun" }}
        </template>
        <template #cell-published="{ row }">
          <published-tag :published="row.published" />
        </template>
      </admin-table>
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.thumbnail {
  position: relative;
  flex: none;
  width: 4.5rem;
  aspect-ratio: 16 / 10;
  border-radius: 0.375rem;
  overflow: hidden;

  &.hidden {
    opacity: 0.45;
  }

  @media (max-width: variables.$sn-phone) {
    width: 3rem;
  }
}
</style>
