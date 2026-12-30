<script lang="ts" setup>
import MainMenu from "@/components/MainMenu.vue";
import ScreenPreview from "@/components/ScreenPreview.vue";
import type { AppItem } from "@/models/AppItem";

// L'accueil sur un vrai écran, avec dans le slot la diapo à essayer
const { apps, aimedApp } = defineProps<{
  /** Apps du menu, celles du site si absent */
  apps?: AppItem[];
  aimedApp?: AppItem;
}>();
</script>

<template>
  <screen-preview>
    <div class="preview-home">
      <div class="preview-panel">
        <slot />
      </div>
      <main-menu :aimed-app="aimedApp" :apps="apps" />
    </div>
  </screen-preview>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.preview-home {
  @include variables.sn-home-measures;

  height: 100svh;
  font-size: 1.0625rem;
  overflow: hidden;
}

.preview-panel {
  position: relative;
  height: 100svh;
}
</style>
