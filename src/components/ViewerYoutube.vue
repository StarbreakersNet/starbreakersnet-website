<script lang="ts" setup>
import { ref } from "vue";
import AppContainer from "@/components/AppContainer.vue";
import { useSiteSettingsStore } from "@/stores/siteSettings";
import { getPlaylistUrl } from "@/utils/embeds";

const siteSettings = useSiteSettingsStore();

const isIframeLoaded = ref(false);
</script>

<template>
  <app-container :loaded="isIframeLoaded" app-id="youtube">
    <iframe
      :src="getPlaylistUrl(siteSettings.settings.youtubePlaylistId)"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
      title="Le Zap, sur YouTube"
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
