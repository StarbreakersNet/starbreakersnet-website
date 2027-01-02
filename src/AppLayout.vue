<script setup lang="ts">
import { RouterView, useRoute, useRouter } from "vue-router";
import AppLoader from "@/components/AppLoader.vue";
import AppHeader from "@/components/AppHeader.vue";
import AuthGate from "@/components/AuthGate.vue";
import PageTransition from "@/components/PageTransition.vue";
import { computed, ref, watch } from "vue";
import MaintenanceView from "@/views/MaintenanceView.vue";
import { useMessage, useNotification } from "naive-ui";
import { registerMessageApi } from "@/composables/useAppMessage";
import { registerNotificationApi } from "@/composables/useAppNotification";
import { useAuthStore } from "@/stores/auth";
import { useBetaStore } from "@/stores/beta";
import { useCatalogStore } from "@/stores/catalog";
import { useSiteSettingsStore } from "@/stores/siteSettings";
import { useUserStore } from "@/stores/user";
import type { LayoutType } from "@/types/Router";

const { layout, maintenanceMode = false } = defineProps<{
  /** Mise en page de la page affichée */
  layout?: LayoutType;
  maintenanceMode?: boolean;
}>();

const emit = defineEmits<{
  /** Une autre page est affichée, une fois la précédente partie */
  pageChanged: [];
}>();

registerMessageApi(useMessage());
registerNotificationApi(useNotification());

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const user = useUserStore();
const beta = useBetaStore();
const catalog = useCatalogStore();
const siteSettings = useSiteSettingsStore();

const isOpened = ref(false);
const isPageReady = ref(false);

const isReady = computed(
  () =>
    beta.access === "open" &&
    auth.isReady &&
    catalog.isReady &&
    siteSettings.isReady &&
    isPageReady.value
);

async function waitForPage() {
  try {
    await router.isReady();
  } catch (error) {
    console.warn("Première page", error);
  }
  isPageReady.value = true;
}

// Déconnexion (bouton, session expirée ou autre onglet) depuis une route protégée : retour à l'accueil
watch(
  () => user.infos.connected,
  connected => {
    if (!connected && route.meta.requiresAuth) {
      router.push({ name: "home" });
    }
  }
);

// Lien de réinitialisation du mot de passe : GoTrue peut renvoyer sur l'accueil (SITE_URL) au lieu de
// /reset-password, par exemple si la demande venait d'une adresse non autorisée. On affiche le
// formulaire quelle que soit la page d'arrivée.
watch(
  () => auth.passwordRecovery,
  async recovery => {
    // Avant la fin de la première navigation, celle-ci reprendrait la main
    await router.isReady();

    if (recovery && route.name !== "reset-password") {
      router.replace({ name: "reset-password" });
    }
  }
);

// Droits arrivés après l'ouverture : la page demandée existe peut-être
watch(
  () => user.infos.permissions,
  permissions => {
    if (permissions.length && route.name === "not-found") {
      router.replace(route.fullPath);
    }
  }
);

waitForPage();
</script>

<template>
  <app-loader
    v-if="!isOpened"
    :locked="beta.access === 'locked'"
    :ready="isReady"
    @opened="isOpened = true" />
  <template v-if="beta.access === 'open'">
    <transition mode="out-in" name="scale">
      <maintenance-view v-if="maintenanceMode" />
      <div v-else>
        <transition name="shrink">
          <app-header v-if="route.name && layout !== 'admin'" />
        </transition>
        <router-view #default="{ Component, route: page }">
          <page-transition @changed="emit('pageChanged')">
            <div v-if="Component" :key="page.matched[0]?.path">
              <component :is="Component" />
            </div>
          </page-transition>
        </router-view>
      </div>
    </transition>
    <auth-gate />
  </template>
</template>
