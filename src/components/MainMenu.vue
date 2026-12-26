<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import GlassPanel from "@/components/GlassPanel.vue";
import AppTile from "@/components/AppTile.vue";
import SButton from "@/components/c/sButton.vue";
import SDrawer from "@/components/c/sDrawer.vue";
import SDrawerContent from "@/components/c/sDrawerContent.vue";
import SGrid from "@/components/c/sGrid.vue";
import SGridItem from "@/components/c/sGridItem.vue";
import type { AimedApp } from "@/composables/useAimedApp";
import type { AppItem } from "@/models/AppItem";
import { useCatalogStore } from "@/stores/catalog";
import type { HomeLevel } from "@/types/HomeLevel";

const level = defineModel<HomeLevel>("level", { required: true });

const { aimedApp } = defineProps<{
  aimedApp?: AppItem;
}>();

const emit = defineEmits<{
  aimed: [aimed: AimedApp];
  released: [];
}>();

const themeVars = useThemeVars();

// Au-delà, les apps vont dans le tiroir
const DOCK_SIZE = 5;

// Au-dessus de l'en-tête, sous les bandes de ScreenEdges : Safari lit la couleur de l'élément du dessus
const DRAWER_Z_INDEX = 150;

const ARROW_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: DOCK_SIZE,
  ArrowUp: -DOCK_SIZE,
};

const catalog = useCatalogStore();

const dockApps = computed(() => catalog.apps.slice(0, DOCK_SIZE));
const nextApps = computed(() => catalog.apps.slice(DOCK_SIZE, DOCK_SIZE * 2));

const isDrawerOpen = computed({
  get: () => level.value === "drawer",
  set: isOpen => {
    level.value = isOpen ? "drawer" : "menu";
  },
});

function handleDockFocus() {
  if (level.value === "image") {
    level.value = "menu";
  }
}

// Le doigt ne vise pas : il ouvre l'app directement
function handlePointerEnter(event: PointerEvent, app: AppItem) {
  if (event.pointerType === "mouse" && level.value === "menu") {
    emit("aimed", { app, source: "pointer" });
  }
}

function handleTileFocus(event: FocusEvent, app: AppItem) {
  if ((event.target as HTMLElement).matches(":focus-visible")) {
    emit("aimed", { app, source: "focus" });
  }
}

// Flèches du clavier d'une tuile à l'autre, comme sur une télécommande
function handleArrow(event: KeyboardEvent) {
  const menu = event.currentTarget as HTMLElement;
  const tiles = [...menu.querySelectorAll<HTMLElement>(".app-tile")];
  const step = ARROW_STEPS[event.key];
  const current = tiles.indexOf(event.target as HTMLElement);

  if (step && current >= 0) {
    event.preventDefault();
    tiles[current + step]?.focus();
  }
}

function handleDockArrow(event: KeyboardEvent) {
  handleArrow(event);

  if (event.key === "ArrowDown" && nextApps.value.length) {
    isDrawerOpen.value = true;
  }
}
</script>

<template>
  <div :class="{ hidden: level === 'image' }" class="main-menu">
    <nav class="dock" @focusin="handleDockFocus()" @keydown="handleDockArrow($event)">
      <glass-panel class="glass" thickness="thin" />
      <app-tile
        v-for="app in dockApps"
        :key="app.id"
        :aimed="level === 'menu' && app.id === aimedApp?.id"
        :app="app"
        @blur="emit('released')"
        @focus="handleTileFocus($event, app)"
        @pointerenter="handlePointerEnter($event, app)"
        @pointerleave="emit('released')" />
    </nav>
    <div v-if="nextApps.length" class="next">
      <div class="row" inert>
        <app-tile v-for="app in nextApps" :key="app.id" :app="app" />
      </div>
      <s-button class="open" text @click="isDrawerOpen = true">
        <span class="tw:sr-only">Toutes les applications</span>
      </s-button>
    </div>
    <s-drawer
      v-model:show="isDrawerOpen"
      :z-index="DRAWER_Z_INDEX"
      height="100%"
      placement="bottom">
      <s-drawer-content closable title="Applications">
        <nav @keydown="handleArrow($event)">
          <s-grid :cols="DOCK_SIZE" class="apps" responsive="self" x-gap="0 640:20" y-gap="18">
            <s-grid-item v-for="app in catalog.apps" :key="app.id">
              <app-tile :app="app" />
            </s-grid-item>
          </s-grid>
        </nav>
      </s-drawer-content>
    </s-drawer>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.main-menu {
  position: absolute;
  inset: 0 0 auto;
  z-index: 30;
  padding-top: 1.875rem;
  pointer-events: none;
  transform: translateY(calc(100dvh - var(--dock-height) - 4.625rem));
  transition: transform 0.7s v-bind("themeVars.cubicBezierEaseOut");

  &.hidden {
    transform: translateY(calc(100dvh + 1.25rem));
  }

  .dock,
  .row {
    display: flex;
    gap: 1.25rem;
    width: var(--dock-width);
    margin: 0 auto;
    padding: 1.25rem;
    color: #fff;

    .app-tile {
      flex: none;
      width: var(--tile-width);
    }
  }

  .dock {
    position: relative;
    justify-content: center;
    height: var(--dock-height);
    color: v-bind("themeVars.textColor1");
    pointer-events: auto;

    // Le verre est à part : un backdrop-filter sur .dock aplatirait la perspective des tuiles
    .glass {
      position: absolute;
      inset: 0;
      border-radius: 2.5rem;
    }
  }

  // Le haut des tuiles suivantes dépasse en bas de l'écran : cette bande ouvre le tiroir
  .next {
    position: relative;
    pointer-events: auto;
  }

  .row {
    padding-top: 0.625rem;
  }

  .open {
    position: absolute;
    inset: 0;
    z-index: 3;
    width: 100%;
    height: 100%;
    border-radius: 0;
  }

  @media (max-width: variables.$sn-phone) {
    transform: translateY(calc(100dvh - 10.375rem));

    .dock,
    .row {
      gap: 0;
      width: auto;
      margin: 0 0.75rem;
      padding: 0.875rem 0.375rem 0.5rem;
    }

    .dock .glass {
      border-radius: 2.25rem;
    }

    .row {
      padding-top: 0.75rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

.apps {
  max-width: 80rem;
  margin: 0 auto;
}
</style>
