<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import AppRing from "@/components/AppRing.vue";
import PageContainer from "@/components/PageContainer.vue";
import { useCatalogStore } from "@/stores/catalog";

const { appId, loaded = false } = defineProps<{
  appId: string;
  loaded?: boolean;
}>();

const themeVars = useThemeVars();

const catalog = useCatalogStore();

const app = computed(() => catalog.findApp(appId));
</script>

<template>
  <page-container>
    <div :style="{ '--app-color': app?.color }" class="app-container">
      <transition>
        <app-ring v-if="app && !loaded" class="ring" loading>
          <app-icon :app="app" />
        </app-ring>
      </transition>
      <div :class="{ loaded }" class="app-wrapper">
        <slot name="default" />
      </div>
    </div>
  </page-container>
</template>

<style lang="scss" scoped>
.app-container {
  position: relative;
  flex: 1;
  display: grid;
  place-items: center;
  min-height: 20rem;
  overflow: clip;
  border-radius: v-bind("themeVars.borderRadiusLarge");
  background: var(--app-color);

  .ring {
    --ring-size: min(44vmin, 23.75rem);
    --ring-color: #fff;
  }

  .app-wrapper {
    position: absolute;
    inset: 0;
    visibility: hidden;

    &.loaded {
      visibility: visible;
    }
  }
}
</style>
