<script setup lang="ts">
import { RouterView, useRoute, useRouter } from "vue-router";
import AppLoader from "@/components/AppLoader.vue";
import AppHeader from "@/components/AppHeader.vue";
import AuthGate from "@/components/AuthGate.vue";
import { computed, watch } from "vue";
import MaintenanceView from "@/views/MaintenanceView.vue";
import { useMessage, useNotification, useThemeVars } from "naive-ui";
import { registerMessageApi } from "@/composables/useAppMessage";
import { registerNotificationApi } from "@/composables/useAppNotification";
import { useAuthStore } from "@/stores/auth";
import { useUserStore } from "@/stores/user";

const { maintenanceMode = false } = defineProps<{
  maintenanceMode?: boolean;
}>();

registerMessageApi(useMessage());
registerNotificationApi(useNotification());

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const user = useUserStore();
const themeVars = useThemeVars();

const layout = computed(() => route.meta.layout ?? "page");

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

// La page grossit et rétrécit autour du milieu de l'écran, et pas du sien : elle est souvent plus haute
function centerScale(page: Element) {
  const middle = window.scrollY + window.innerHeight / 2;

  (page as HTMLElement).style.transformOrigin = `50% ${middle}px`;
}

// L'ancienne page a disparu : remonter plus tôt la ferait sauter pendant qu'elle part
function handlePageEnter(page: Element) {
  window.scrollTo(0, 0);
  centerScale(page);
}
</script>

<template>
  <transition>
    <app-loader v-if="!auth.isReady" />
  </transition>
  <transition mode="out-in" name="scale">
    <maintenance-view v-if="maintenanceMode" />
    <div v-else :class="layout" class="app-layout">
      <transition name="shrink">
        <app-header v-if="route.name" />
      </transition>
      <router-view #default="{ Component, route: page }">
        <transition
          mode="out-in"
          name="scale"
          @before-enter="handlePageEnter($event)"
          @before-leave="centerScale($event)">
          <div v-if="Component" :key="page.name">
            <component :is="Component" />
            <div class="page-end" />
          </div>
        </transition>
      </router-view>
      <auth-gate />
    </div>
  </transition>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-layout {
  &:is(.page, .wide, .split) {
    background: linear-gradient(
      v-bind("themeVars.bodyColor"),
      v-bind("themeVars.pageColor") variables.$sn-edge-height
    );

    // Sous la page, Safari montre la couleur du body. Un élément sticky au bord de l'écran lui donne la sienne
    .page-end {
      position: sticky;
      height: variables.$sn-edge-height;
      margin-top: calc(-1 * variables.$sn-edge-height);
      background: v-bind("themeVars.pageColor");
    }
  }
}
</style>
