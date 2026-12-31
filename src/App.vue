<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { getAdminOverrideTheme, getNaiveOverrideTheme, getNaiveTheme } from "@/utils/naiveTheme";
import { vKonami } from "vue-konami";
import AppLayout from "@/AppLayout.vue";
import {
  dateFrFR,
  frFR,
  NConfigProvider,
  NGlobalStyle,
  NMessageProvider,
  NModalProvider,
  NNotificationProvider,
} from "naive-ui";
import { useMediaQuery } from "@/composables/useMediaQuery";
import { TOUCH_QUERY } from "@/models/ScreenQuery";
import { useAuthStore } from "@/stores/auth";
import { useSiteSettingsStore } from "@/stores/siteSettings";
import { useUserStore } from "@/stores/user";
import type { LayoutType } from "@/types/Router";

/** Mises en page posées sur le fond de page du thème ; les autres restent sur le bordeaux du site */
const PAGE_LAYOUTS: LayoutType[] = ["page", "wide", "split", "admin"];

const route = useRoute();
const auth = useAuthStore();
const siteSettings = useSiteSettingsStore();
const user = useUserStore();

const isTouch = useMediaQuery(TOUCH_QUERY);
const theme = computed(() => getNaiveTheme(user.settings.theme));
// La page qui part garde son thème pendant la transition
const shownLayout = ref<LayoutType>();
const layout = computed(() => shownLayout.value ?? route.meta.layout);
const themeOverride = computed(() =>
  layout.value === "admin"
    ? getAdminOverrideTheme(user.settings.theme, isTouch.value)
    : getNaiveOverrideTheme(user.settings.theme)
);
const konamiMaintenance = ref(false);
// Avant que la session soit lue, on ne sait pas encore si le site est ouvert à ce visiteur
const isClosed = computed(
  () => auth.isReady && siteSettings.settings.maintenance && !user.can("settings")
);
const maintenanceMode = computed(() => konamiMaintenance.value || isClosed.value);
const maintenanceConfig = {
  timeout: 500,
  chain: ["h", "a", "c", "k", "e", "r", "m", "a", "n"],
  callback() {
    konamiMaintenance.value = !konamiMaintenance.value;
    // eslint-disable-next-line no-console -- message voulu, pour qui trouve le code Konami
    console.log(
      `Maintenance mode ${konamiMaintenance.value ? "enabled" : "disabled"}. You are a hacker!`
    );
  },
};

// Sur iPhone, Safari montre le fond du site sous ses barres : il prend la couleur de la page affichée
const bodyColor = computed(() => {
  const { pageColor, bodyColor: siteColor } = themeOverride.value.common ?? {};
  const isPage = route.name && PAGE_LAYOUTS.includes(layout.value ?? "page");

  return isPage && !maintenanceMode.value ? pageColor : siteColor;
});

watch(
  () => user.settings.theme,
  value => {
    // Pour base.scss : barres de défilement et champs natifs du navigateur
    document.documentElement.dataset.theme = value;
  },
  { immediate: true }
);

onMounted(async () => {
  await nextTick();
});
</script>

<template>
  <n-config-provider
    v-konami="maintenanceConfig"
    :date-locale="dateFrFR"
    :locale="frFR"
    :theme="theme"
    :theme-overrides="themeOverride"
    inline-theme-disabled>
    <n-config-provider :theme-overrides="{ common: { bodyColor } }" abstract>
      <n-global-style />
    </n-config-provider>
    <n-message-provider placement="bottom">
      <n-notification-provider placement="bottom-right">
        <n-modal-provider>
          <app-layout
            :layout="layout"
            :maintenance-mode
            @page-changed="shownLayout = route.meta.layout ?? 'page'" />
        </n-modal-provider>
      </n-notification-provider>
    </n-message-provider>
  </n-config-provider>
</template>
