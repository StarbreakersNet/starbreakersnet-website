<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, useTemplateRef } from "vue";
import AppTile from "@/components/AppTile.vue";
import GlassPanel from "@/components/GlassPanel.vue";
import SGrid from "@/components/c/sGrid.vue";
import SGridItem from "@/components/c/sGridItem.vue";
import type { AimedApp } from "@/composables/useAimedApp";
import type { AppItem } from "@/models/AppItem";
import { useCatalogStore } from "@/stores/catalog";

const { aimedApp, apps = undefined } = defineProps<{
  aimedApp?: AppItem;
  /** Apps à montrer à la place de celles du site */
  apps?: AppItem[];
}>();

const emit = defineEmits<{
  aimed: [aimed: AimedApp];
  released: [];
}>();

/** Nombre de tuiles par ligne, dans le dock comme dans la liste en dessous */
const DOCK_SIZE = 5;

const ARROW_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: DOCK_SIZE,
  ArrowUp: -DOCK_SIZE,
};

const themeVars = useThemeVars();

const menuRef = useTemplateRef<HTMLElement>("menuRef");

const catalog = useCatalogStore();

const shownApps = computed(() => apps ?? catalog.apps);
const dockApps = computed(() => shownApps.value.slice(0, DOCK_SIZE));
const otherApps = computed(() => shownApps.value.slice(DOCK_SIZE));

// Le doigt ne vise pas : il ouvre l'app directement
function handlePointerEnter(event: PointerEvent, app: AppItem) {
  if (event.pointerType === "mouse") {
    emit("aimed", { app, source: "pointer" });
  }
}

function handleTileFocus(event: FocusEvent, app: AppItem) {
  if ((event.target as HTMLElement).matches(":focus-visible")) {
    emit("aimed", { app, source: "focus" });
  }
}

/** Flèches du clavier d'une tuile à l'autre, comme sur une télécommande */
function handleKeydown(event: KeyboardEvent) {
  const tiles = [...(menuRef.value?.querySelectorAll<HTMLElement>(".app-tile") ?? [])];
  const current = tiles.indexOf(event.target as HTMLElement);
  const step = ARROW_STEPS[event.key];

  if (current >= 0 && step) {
    event.preventDefault();
    tiles[current + step]?.focus();
  }
}
</script>

<template>
  <nav ref="menuRef" class="main-menu" @keydown="handleKeydown($event)">
    <div class="dock">
      <glass-panel class="glass" thickness="thin" />
      <s-grid :cols="DOCK_SIZE" x-gap="0 640:20">
        <s-grid-item v-for="app in dockApps" :key="app.id">
          <app-tile
            :aimed="app.id === aimedApp?.id"
            :app="app"
            @blur="emit('released')"
            @focus="handleTileFocus($event, app)"
            @pointerenter="handlePointerEnter($event, app)"
            @pointerleave="emit('released')" />
        </s-grid-item>
      </s-grid>
    </div>
    <div v-if="otherApps.length" class="others">
      <s-grid :cols="DOCK_SIZE" x-gap="0 640:20" y-gap="20 640:52">
        <s-grid-item v-for="app in otherApps" :key="app.id">
          <app-tile :app="app" show-name />
        </s-grid-item>
      </s-grid>
    </div>
  </nav>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

// Aussi large que l'écran et jusqu'en bas : un geste à côté des apps ne doit pas toucher le carrousel, dessous
.main-menu {
  position: relative;
  // Remonte par-dessus le bas du carrousel
  margin-top: calc(-1 * (var(--bar-height) + var(--dock-height) + var(--dock-bottom)));
  // Avec la place de la barre de Safari : le carrousel, haut de 100lvh, remonterait à la fin du défilement
  padding: 0 calc((100% - var(--dock-width)) / 2) calc(var(--bar-height) + var(--dock-bottom));

  .dock {
    position: relative;
    padding: 1.25rem;
    border-radius: 2.5rem;
    box-shadow: 0 4px 16px rgb(0 0 0 / 0.05);
  }

  // Le verre est à part : un backdrop-filter sur .dock aplatirait la perspective des tuiles
  // Son ombre aussi : elle agrandirait le verre jusqu'à la barre du carrousel, dont chaque image referait le flou
  .dock .glass {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: v-bind("themeVars.boxShadowGlass");
  }

  .others {
    padding: 0.625rem 1.25rem 0;
    color: #fff;

    .app-tile {
      scroll-snap-align: end;
      scroll-margin-bottom: var(--dock-bottom);
    }
  }

  @media (max-width: variables.$sn-phone) {
    .dock {
      padding: 0.875rem 0.375rem 0.5rem;
      border-radius: 2.25rem;
    }

    .others {
      padding-inline: 0.375rem;
    }
  }
}
</style>
