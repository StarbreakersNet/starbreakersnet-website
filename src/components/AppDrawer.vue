<script lang="ts" setup>
import { IconX } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import AppTile from "@/components/AppTile.vue";
import GlassPanel from "@/components/GlassPanel.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SGrid from "@/components/c/sGrid.vue";
import SGridItem from "@/components/c/sGridItem.vue";
import SH2 from "@/components/c/sH2.vue";
import { useCatalogStore } from "@/stores/catalog";
import { DOCK_SIZE } from "@/utils/appTiles";

const emit = defineEmits<{ closed: [] }>();

const themeVars = useThemeVars();
const catalog = useCatalogStore();
</script>

<template>
  <glass-panel class="app-drawer" tag="section" thickness="thick">
    <s-flex class="header" justify="space-between">
      <s-h2 class="title">Applications</s-h2>
      <s-button circle secondary @click="emit('closed')">
        <template #icon>
          <icon-x />
        </template>
        <span class="tw:sr-only">Fermer</span>
      </s-button>
    </s-flex>
    <nav>
      <s-grid :cols="DOCK_SIZE" class="apps" responsive="self" x-gap="0 640:20" y-gap="18">
        <s-grid-item v-for="app in catalog.apps" :key="app.id">
          <app-tile :app="app" />
        </s-grid-item>
      </s-grid>
    </nav>
  </glass-panel>
</template>

<style lang="scss" scoped>
.app-drawer {
  position: relative;
  // Au-dessus de l'en-tête
  z-index: 101;
  // lvh : remplit encore l'écran quand la barre de Safari se replie
  min-height: 100lvh;
  padding: 1.75rem v-bind("themeVars.pageMargin") 2rem;

  .header {
    margin-bottom: 2rem;
  }

  .title {
    font-size: clamp(1.875rem, 4vw, 2.125rem);
  }

  .apps {
    max-width: 80rem;
    margin: 0 auto;
  }
}
</style>
