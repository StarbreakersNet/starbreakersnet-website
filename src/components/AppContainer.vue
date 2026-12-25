<script lang="ts" setup>
import { computed } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import { useCatalogStore } from "@/stores/catalog";

const { appId, loaded = false } = defineProps<{
  appId: string;
  loaded?: boolean;
}>();

const catalog = useCatalogStore();

const app = computed(() => catalog.findApp(appId));
</script>

<template>
  <transition-group :style="{ background: app?.color }" class="app-container" tag="div">
    <div v-if="!loaded" key="icon" class="icon-wrapper">
      <app-icon v-if="app" :app="app" class="icon" />
    </div>
    <div v-show="loaded" key="app" class="app-wrapper">
      <slot name="default" />
    </div>
  </transition-group>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-container {
  position: relative;
  flex: 1;
  min-height: 320px;
  border-radius: variables.$sn-apple-border-radius;
  overflow: clip;

  .app-wrapper {
    position: absolute;
    inset: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .icon-wrapper {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;

    .icon {
      font-size: 22vmin;
    }
  }
}
</style>
