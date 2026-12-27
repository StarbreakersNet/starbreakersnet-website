<script setup lang="ts">
import { RouterView, useRoute, useRouter } from "vue-router";
import AppLoader from "@/components/AppLoader.vue";
import AppHeader from "@/components/AppHeader.vue";
import AuthGate from "@/components/AuthGate.vue";
import { computed, type VNode, watch } from "vue";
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

// Le body ne défile pas : sans focus dans la page, les touches de défilement n'auraient aucun effet
function focusView({ el }: VNode) {
  if (!el?.contains(document.activeElement)) {
    el?.focus({ preventScroll: true });
  }
}
</script>

<template>
  <transition>
    <app-loader v-if="!auth.isReady" />
  </transition>
  <transition mode="out-in" name="scale">
    <div v-if="maintenanceMode" class="app-layout">
      <div class="view">
        <maintenance-view />
      </div>
    </div>
    <div v-else :class="layout" class="app-layout">
      <transition name="shrink">
        <app-header v-if="route.name" />
      </transition>
      <router-view #default="{ Component, route: page }">
        <transition mode="out-in" name="scale">
          <div
            v-if="Component"
            :key="page.name"
            class="view"
            tabindex="-1"
            @vue:mounted="focusView($event)">
            <component :is="Component" />
          </div>
        </transition>
      </router-view>
      <auth-gate />
    </div>
  </transition>
</template>

<style lang="scss" scoped>
// Trois couches qui ne bougent pas : l'en-tête, la page (.view), et la couleur de fond. Seul le contenu de
// .view défile, chaque page a le sien et garde donc sa position pendant la transition
.app-layout {
  --full-height: 100lvh;
  // Ce que la barre de Safari recouvre en bas, 0 ailleurs
  --bar-height: calc(var(--full-height) - 100svh);

  height: var(--full-height);

  // Sur iPhone, l'écran continue sous 100lvh, derrière la barre repliée (environ 58px)
  @supports (-webkit-touch-callout: none) {
    --full-height: calc(100lvh + 4rem);
  }

  &:is(.page, .wide, .split) {
    background: v-bind("themeVars.pageColor");
  }

  .view {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden auto;
    // Un élément qui prend le focus derrière la barre de Safari ferait défiler le body
    scroll-padding-bottom: var(--bar-height);
    outline: none;
  }
}
</style>
