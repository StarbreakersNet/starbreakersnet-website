<script lang="ts" setup>
import { computed, useTemplateRef } from "vue";
import AppTile from "@/components/AppTile.vue";
import HButton from "@/components/c/hButton.vue";
import HH2 from "@/components/c/hH2.vue";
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

// Au-delà, les apps vont dans le tiroir
const DOCK_SIZE = 5;

const ARROW_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: DOCK_SIZE,
  ArrowUp: -DOCK_SIZE,
};

const catalog = useCatalogStore();

const trayRef = useTemplateRef<HTMLElement>("trayRef");

const dockApps = computed(() => catalog.apps.slice(0, DOCK_SIZE));
const drawerApps = computed(() => catalog.apps.slice(DOCK_SIZE));

function isScrolled() {
  return (trayRef.value?.scrollTop ?? 0) > 0;
}

function handleDrawerFocus() {
  level.value = "drawer";
}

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
  const tiles = [...(trayRef.value?.querySelectorAll<HTMLElement>(".app-tile") ?? [])];
  const step = ARROW_STEPS[event.key];
  const current = tiles.indexOf(event.target as HTMLElement);

  if (step && current >= 0) {
    const next = Math.min(tiles.length - 1, current + step);

    event.preventDefault();

    if (next >= 0) {
      tiles[next]?.focus({ preventScroll: true });
    }

    if (next < DOCK_SIZE && event.key === "ArrowUp") {
      level.value = "menu";
    }
  }
}

defineExpose({ isScrolled });
</script>

<template>
  <div :class="level" class="main-menu">
    <div class="shade" @click="level = 'menu'" />
    <h-h2 class="title">Applications</h-h2>
    <nav ref="trayRef" class="tray" @keydown="handleArrow($event)">
      <div class="dock" @focusin="handleDockFocus()">
        <app-tile
          v-for="app in dockApps"
          :key="app.id"
          :aimed="level === 'menu' && app.id === aimedApp?.id"
          :app="app"
          @blur="emit('released')"
          @focus="handleTileFocus($event, app)"
          @pointerenter="handlePointerEnter($event, app)"
          @pointerleave="emit('released')" />
      </div>
      <div v-if="drawerApps.length" class="drawer" @focusin="handleDrawerFocus()">
        <app-tile v-for="app in drawerApps" :key="app.id" :app="app" />
        <h-button v-if="level !== 'drawer'" class="open" text @click="level = 'drawer'" />
      </div>
    </nav>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.main-menu {
  .shade {
    position: absolute;
    inset: 0;
    z-index: 20;
    background: color-mix(in srgb, var(--modal-color) 70%, transparent);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.6s;
  }

  .title {
    position: absolute;
    top: 28px;
    left: var(--page-margin);
    z-index: 40;
    font-size: 2.125rem;
    font-weight: 700;
    line-height: 48px;
    letter-spacing: -0.025em;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.4s;
  }

  .tray {
    position: absolute;
    inset: 0 0 auto;
    z-index: 30;
    height: 100%;
    padding-top: 30px;
    pointer-events: none;
    transform: translateY(calc(100dvh - var(--dock-height) - 74px));
    transition: transform 0.7s var(--cubic-bezier-ease-out);
  }

  .dock,
  .drawer {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    width: var(--dock-width);
    margin: 0 auto;
    padding: 20px;
    pointer-events: auto;
  }

  .dock {
    justify-content: center;
    height: var(--dock-height);

    // Le verre est à part : un backdrop-filter sur .dock aplatirait la perspective des tuiles
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 40px;
      background: light-dark(rgb(255 255 255 / 0.32), rgb(255 255 255 / 0.1));
      box-shadow: var(--box-shadow-glass);
      backdrop-filter: blur(6px) saturate(1.15);
      transition: opacity 0.4s;
    }
  }

  .drawer {
    padding-top: 10px;
  }

  // Le haut des tuiles du tiroir dépasse en bas de l'écran : viser cette bande ouvre le tiroir
  .open {
    position: absolute;
    inset: 0;
    z-index: 3;
    width: 100%;
    height: 100%;
    border-radius: 0;
  }

  &.drawer {
    .shade,
    .title {
      opacity: 1;
    }

    .shade {
      pointer-events: auto;
    }

    .tray {
      height: calc(100dvh - 74px);
      overflow-y: auto;
      pointer-events: auto;
      touch-action: pan-y;
      transform: translateY(74px);
    }

    .dock::before {
      opacity: 0;
    }
  }

  &.image .tray {
    transform: translateY(calc(100dvh + 20px));
  }

  @media (max-width: variables.$sn-phone) {
    .title {
      top: 16px;
      font-size: 1.875rem;
    }

    .tray {
      transform: translateY(calc(100dvh - 166px));
    }

    .dock,
    .drawer {
      gap: 0;
      width: auto;
      margin: 0 12px;
      padding: 14px 6px 8px;
    }

    .dock::before {
      border-radius: 36px;
    }

    .drawer {
      row-gap: 18px;
      padding-top: 12px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shade,
    .title,
    .tray,
    .dock::before {
      transition: none;
    }
  }
}
</style>
