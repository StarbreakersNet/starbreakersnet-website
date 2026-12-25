<script setup lang="ts">
import { RouterView, useRoute, useRouter } from "vue-router";
import AppLoader from "@/components/AppLoader.vue";
import AppHeader from "@/components/AppHeader.vue";
import MainMenu from "@/components/MainMenu.vue";
import { computed, watch } from "vue";
import MaintenanceView from "@/views/MaintenanceView.vue";
import { useMessage, useNotification } from "naive-ui";
import { registerMessageApi } from "@/composables/useAppMessage";
import { registerNotificationApi } from "@/composables/useAppNotification";
import { useThemeCssVars } from "@/composables/useThemeCssVars";
import { useAuthStore } from "@/stores/auth";
import { useUserStore } from "@/stores/user";

const { maintenanceMode = false } = defineProps<{
  maintenanceMode?: boolean;
}>();

registerMessageApi(useMessage());
registerNotificationApi(useNotification());
useThemeCssVars();

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const user = useUserStore();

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
  recovery => {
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
      <transition name="fade-y">
        <footer v-if="route.name && layout === 'home'" class="menu">
          <main-menu />
        </footer>
      </transition>
    </div>
  </transition>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  &.page .content {
    padding: 104px var(--page-margin) 40px;

    @media (max-width: variables.$sn-phone) {
      padding: 80px 14px 24px;
    }

    > :deep(*) {
      width: 100%;
      margin-inline: auto;
    }
  }

  .menu {
    position: absolute;
    right: variables.$sn-main-padding;
    bottom: variables.$sn-main-padding;
    left: variables.$sn-main-padding;
    z-index: 10;
  }
}
</style>
