<script lang="ts" setup>
import { ref } from "vue";
import { YOUTUBE_ZAP_URL } from "@/utils/embeds";
import AppContainer from "@/components/AppContainer.vue";

const isIframeLoaded = ref(false);
</script>

<template>
  <app-container :loaded="isIframeLoaded" app-id="youtube">
    <iframe
      :src="YOUTUBE_ZAP_URL"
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
