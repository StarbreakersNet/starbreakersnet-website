<script lang="ts" setup>
import { IconPlus } from "@tabler/icons-vue";
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import AdminTable from "@/components/AdminTable.vue";
import PublishedTag from "@/components/PublishedTag.vue";
import AppIcon from "@/components/AppIcon.vue";
import SButton from "@/components/c/sButton.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { APP_PAGES } from "@/models/AppPage";
import { useAdminAppsStore } from "@/stores/adminApps";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminRowAction } from "@/types/AdminRowAction";
import type { AdminApp } from "@/types/AdminApp";
import { getContentActions } from "@/utils/contentActions";
import { matchesSearch } from "@/utils/search";

const COLUMNS: AdminColumn[] = [
  {
    key: "name",
    title: "App",
    minWidth: 240,
    main: true,
    media: { width: "2.75rem", height: "1.75rem" },
  },
  { key: "target", title: "Ouvre", minWidth: 220 },
  { key: "place", title: "Place", width: 140 },
  { key: "published", title: "État", width: 110, main: true },
];

const DOCK_SIZE = 5;

const router = useRouter();
const adminApps = useAdminAppsStore();
const confirm = useConfirm();
const { query, update } = useListQuery({ search: "", view: "all" });

const loading = useLoader();
const saving = useLoader();
const selection = ref<string[]>([]);

// Déjà en mémoire, la liste s'affiche tout de suite et se met à jour ensuite
const isLoading = computed(() => loading.loading && !adminApps.apps.length);

const views = computed(() => {
  const online = adminApps.apps.filter(({ published }) => published).length;

  return [
    { value: "all", label: "Toutes", count: isLoading.value ? undefined : adminApps.apps.length },
    { value: "online", label: "En ligne", count: isLoading.value ? undefined : online },
    {
      value: "hidden",
      label: "Masquées",
      count: isLoading.value ? undefined : adminApps.apps.length - online,
    },
  ];
});

const rows = computed(() =>
  adminApps.apps.filter(
    ({ name, published }) =>
      matchesSearch(name, query.value.search) &&
      (query.value.view === "all" || published === (query.value.view === "online"))
  )
);

// Déplacer une ligne n'a de sens que dans la liste complète
const isComplete = computed(() => rows.value.length === adminApps.apps.length);

function describeTarget({ routeName, externalLink }: AdminApp) {
  const page = APP_PAGES.find(({ value }) => value === routeName);

  return page ? `Page du site : ${page.label}` : (externalLink ?? "");
}

function describePlace(app: AdminApp) {
  const online = adminApps.apps.filter(({ published }) => published);

  if (!app.published) {
    return "";
  }
  return online.indexOf(app) < DOCK_SIZE ? "Dock" : "Sous le dock";
}

function getLink(app: AdminApp) {
  return { name: "admin-app", params: { appId: app.id } };
}

function getActions(app: AdminApp) {
  const index = adminApps.apps.indexOf(app);

  return getContentActions({
    published: app.published,
    removable: !app.builtIn,
    first: index === 0 || !isComplete.value,
    last: index === adminApps.apps.length - 1 || !isComplete.value,
  });
}

async function removeApp(app: AdminApp) {
  const confirmed = await confirm({
    title: `Supprimer "${app.name}" ?`,
    content: "L'app disparaîtra du menu, définitivement.",
    action: "Supprimer",
    danger: true,
  });

  if (confirmed) {
    await saving.run(() => adminApps.remove(app));
  }
}

async function handleAction({ key, row: app }: AdminRowAction<AdminApp>) {
  const index = adminApps.apps.indexOf(app);

  switch (key) {
    case "edit":
      await router.push(getLink(app));
      break;
    case "publish":
      await saving.run(() => adminApps.setPublished(app, !app.published));
      break;
    case "up":
      await adminApps.move(index, index - 1);
      break;
    case "down":
      await adminApps.move(index, index + 1);
      break;
    case "remove":
      await removeApp(app);
      break;
  }
}

async function publishSelection(published: boolean) {
  const apps = adminApps.apps.filter(({ id }) => selection.value.includes(id));

  await saving.run(() => Promise.all(apps.map(app => adminApps.setPublished(app, published))));
  selection.value = [];
}

function createApp() {
  router.push({ name: "admin-app-new" });
}

async function load() {
  await loading.run(adminApps.load);
}

onMounted(load);
</script>

<template>
  <admin-page
    detail="Les cinq premières sont dans le dock de l'accueil, les suivantes en dessous."
    title="Apps du menu">
    <template #actions>
      <s-button type="primary" @click="createApp()">
        <template #icon>
          <icon-plus />
        </template>
        Ajouter une app
      </s-button>
    </template>
    <template #default>
      <admin-table
        v-model:selection="selection"
        :columns="COLUMNS"
        :failed="adminApps.failed"
        :busy="saving.loading"
        :loading="isLoading"
        :reorderable="isComplete"
        :row-actions="getActions"
        :row-link="getLink"
        :rows="rows"
        :search="query.search"
        :view="query.view"
        :views="views"
        empty-text="Aucune app ici."
        search-placeholder="Nom"
        selectable
        @action="handleAction($event)"
        @moved="adminApps.move($event.from, $event.to)"
        @retried="load()"
        @update:search="update({ search: $event })"
        @update:view="update({ view: $event })">
        <template #bulk>
          <s-button secondary size="small" @click="publishSelection(true)">
            Mettre en ligne
          </s-button>
          <s-button secondary size="small" @click="publishSelection(false)">Masquer</s-button>
        </template>
        <template #cell-name="{ row }">
          <admin-record :phone-detail="describePlace(row)" :title="row.name" :to="getLink(row)">
            <template #media>
              <div
                :class="{ hidden: !row.published }"
                :style="{ '--tile-color': row.color, '--tile-highlight': row.highlight }"
                class="tile">
                <app-icon :app="row" />
              </div>
            </template>
          </admin-record>
        </template>
        <template #cell-target="{ row }">{{ describeTarget(row) }}</template>
        <template #cell-place="{ row }">{{ describePlace(row) }}</template>
        <template #cell-published="{ row }">
          <published-tag :published="row.published" />
        </template>
      </admin-table>
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
.tile {
  display: grid;
  flex: none;
  place-items: center;
  width: 2.75rem;
  aspect-ratio: 5 / 3.4;
  border-radius: 0.375rem;
  background: linear-gradient(155deg, var(--tile-highlight), var(--tile-color) 62%);
  font-size: 1.375rem;

  &.hidden {
    opacity: 0.45;
  }
}
</style>
