<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { getNaiveOverrideTheme, getNaiveTheme } from "@/utils/naiveTheme";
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
import { useUserStore } from "@/stores/user";
import type { LayoutType } from "@/types/Router";
import type { ThemeType } from "@/types/User";

/** Mises en page posées sur le fond de page du thème ; les autres restent sur le bordeaux du site */
const PAGE_LAYOUTS: LayoutType[] = ["page", "wide", "split"];

const route = useRoute();
const user = useUserStore();

const theme = ref(getNaiveTheme("dark"));
const themeOverride = ref(getNaiveOverrideTheme("dark"));
const maintenanceMode = ref(false);
const maintenanceConfig = {
  timeout: 500,
  chain: ["h", "a", "c", "k", "e", "r", "m", "a", "n"],
  callback() {
    maintenanceMode.value = !maintenanceMode.value;
    // eslint-disable-next-line no-console -- message voulu, pour qui trouve le code Konami
    console.log(
      `Maintenance mode ${maintenanceMode.value ? "enabled" : "disabled"}. You are a hacker!`
    );
  },
};

// Sur iPhone, Safari montre le fond du site sous ses barres : il prend la couleur de la page affichée
const bodyColor = computed(() => {
  const { pageColor, bodyColor: siteColor } = themeOverride.value.common ?? {};
  const isPage = route.name && PAGE_LAYOUTS.includes(route.meta.layout ?? "page");

  return isPage && !maintenanceMode.value ? pageColor : siteColor;
});

function setAppTheme(newTheme: ThemeType) {
  theme.value = getNaiveTheme(newTheme);
  themeOverride.value = getNaiveOverrideTheme(newTheme);
}

watch(
  () => user.settings.theme,
  value => {
    setAppTheme(value);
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
          <app-layout :maintenance-mode />
        </n-modal-provider>
      </n-notification-provider>
    </n-message-provider>
  </n-config-provider>
</template>
