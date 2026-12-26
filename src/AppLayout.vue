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
      <div class="content">
        <router-view #default="{ Component }">
          <transition mode="out-in" name="scale">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
      <auth-gate />
    </div>
  </transition>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;

  --layout-margin: v-bind("themeVars.pageMargin");

  &:is(.page, .wide, .split) {
    background: v-bind("themeVars.pageColor");
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  // En-tête aligné sur les colonnes de widgets
  &.wallpaper {
    --layout-margin: max(1.75rem, (100vw - 82.5rem) / 2);

    @media (max-width: variables.$sn-tablet) {
      --layout-margin: max(1.375rem, (100vw - 35rem) / 2);
    }
  }

  &:is(.page, .wallpaper) .content {
    padding: 6.5rem var(--layout-margin) 2.5rem;

    @media (max-width: variables.$sn-phone) {
      padding: 5rem 0.875rem 1.5rem;
    }

    > :deep(*) {
      width: 100%;
      margin-inline: auto;
    }
  }
}
</style>
