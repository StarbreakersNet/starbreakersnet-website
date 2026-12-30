<script lang="ts" setup>
import { ref } from "vue";
import AppContainer from "@/components/AppContainer.vue";
import { useSiteSettingsStore } from "@/stores/siteSettings";
import { getDiscordWidgetUrl } from "@/utils/embeds";

const siteSettings = useSiteSettingsStore();

const isIframeLoaded = ref(false);
</script>

<template>
  <app-container :loaded="isIframeLoaded" app-id="discord">
    <iframe
      :src="getDiscordWidgetUrl(siteSettings.settings.discordServerId)"
      title="Salon Discord des Starbreakers"
      allowtransparency="true"
      @load="isIframeLoaded = true" />
  </app-container>
</template>

<style lang="scss" scoped>
iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>
