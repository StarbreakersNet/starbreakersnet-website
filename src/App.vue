<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from "vue";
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
import type { ThemeType } from "@/types/User";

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
    <n-global-style />
    <n-message-provider placement="bottom">
      <n-notification-provider container-class="h-notification" placement="bottom-right">
        <n-modal-provider>
          <app-layout :maintenance-mode />
        </n-modal-provider>
      </n-notification-provider>
    </n-message-provider>
  </n-config-provider>
</template>
