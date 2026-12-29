<script lang="ts" setup>
import { IconPlus } from "@tabler/icons-vue";
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import AdminList from "@/components/AdminList.vue";
import AdminListItem from "@/components/AdminListItem.vue";
import AppIcon from "@/components/AppIcon.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SP from "@/components/c/sP.vue";
import { useLoader } from "@/composables/useLoader";
import { APP_PAGES } from "@/models/AppPage";
import { useAdminAppsStore } from "@/stores/adminApps";
import type { AdminApp } from "@/types/AdminApp";

const router = useRouter();
const adminApps = useAdminAppsStore();

const loading = useLoader();
const saving = useLoader();

async function load() {
  await loading.run(adminApps.load);
}

function describeTarget({ routeName, externalLink }: AdminApp) {
  const page = APP_PAGES.find(({ value }) => value === routeName);

  return page ? `Page du site : ${page.label}` : (externalLink ?? "");
}

function createApp() {
  router.push({ name: "admin-app-new" });
}

function editApp(appId: string) {
  router.push({ name: "admin-app", params: { appId } });
}

onMounted(load);
</script>

<template>
  <section class="admin-apps-view">
    <s-flex :size="[24, 12]" class="head" justify="space-between" wrap>
      <s-p class="intro" depth="3">
        Les apps du menu de l'accueil. Les cinq premières sont dans le dock, les suivantes en
        dessous.
      </s-p>
      <s-button type="primary" @click="createApp()">
        <template #icon>
          <icon-plus />
        </template>
        Ajouter une app
      </s-button>
    </s-flex>
    <admin-list
      :empty="!adminApps.apps.length"
      :failed="adminApps.failed"
      :loading="loading.loading"
      empty-text="Aucune app pour l'instant."
      @retried="load()">
      <admin-list-item
        v-for="(app, index) in adminApps.apps"
        :key="app.id"
        :busy="saving.loading"
        :detail="describeTarget(app)"
        :first="index === 0"
        :last="index === adminApps.apps.length - 1"
        :published="app.published"
        :removable="!app.builtIn"
        :title="app.name"
        @edited="editApp(app.id)"
        @moved="saving.run(() => adminApps.move(index, $event))"
        @published-changed="saving.run(() => adminApps.setPublished(app, $event))"
        @removed="saving.run(() => adminApps.remove(app))">
        <template #thumbnail>
          <div
            :style="{ '--tile-color': app.color, '--tile-highlight': app.highlight }"
            class="tile">
            <app-icon :app="app" class="icon" />
          </div>
        </template>
      </admin-list-item>
    </admin-list>
  </section>
</template>

<style lang="scss" scoped>
.admin-apps-view {
  .head {
    margin-bottom: 1.25rem;
  }

  .intro {
    flex: 1 1 20rem;
    margin: 0;
  }

  .tile {
    display: grid;
    place-items: center;
    height: 100%;
    background: linear-gradient(155deg, var(--tile-highlight), var(--tile-color) 62%);
  }

  .icon {
    font-size: 2.75rem;
  }
}
</style>
