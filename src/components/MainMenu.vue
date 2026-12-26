<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, useTemplateRef } from "vue";
import GlassPanel from "@/components/GlassPanel.vue";
import AppTile from "@/components/AppTile.vue";
import SButton from "@/components/c/sButton.vue";
import type { AimedApp } from "@/composables/useAimedApp";
import type { AppItem } from "@/models/AppItem";
import { useCatalogStore } from "@/stores/catalog";
import { DOCK_SIZE } from "@/utils/appTiles";

/** Menu caché, pour laisser voir l'image */
const hidden = defineModel<boolean>("hidden", { required: true });

const { aimedApp } = defineProps<{
  aimedApp?: AppItem;
}>();

const emit = defineEmits<{
  aimed: [aimed: AimedApp];
  released: [];
  drawerOpened: [];
}>();

const themeVars = useThemeVars();

const openButtonRef = useTemplateRef<InstanceType<typeof SButton>>("openButtonRef");

const catalog = useCatalogStore();

const dockApps = computed(() => catalog.apps.slice(0, DOCK_SIZE));
const nextApps = computed(() => catalog.apps.slice(DOCK_SIZE, DOCK_SIZE * 2));

// Le doigt ne vise pas : il ouvre l'app directement
function handlePointerEnter(event: PointerEvent, app: AppItem) {
  if (event.pointerType === "mouse" && !hidden.value) {
    emit("aimed", { app, source: "pointer" });
  }
}

function handleTileFocus(event: FocusEvent, app: AppItem) {
  if ((event.target as HTMLElement).matches(":focus-visible")) {
    emit("aimed", { app, source: "focus" });
  }
}

/** Le tiroir refermé, le clavier reprend là d'où il s'ouvre */
function focus() {
  openButtonRef.value?.$el.focus({ preventScroll: true });
}

defineExpose({ focus });
</script>

<template>
  <div :class="{ hidden }" class="main-menu">
    <nav class="dock" @focusin="hidden = false">
      <glass-panel class="glass" thickness="thin" />
      <app-tile
        v-for="app in dockApps"
        :key="app.id"
        :aimed="!hidden && app.id === aimedApp?.id"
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
      <s-button ref="openButtonRef" class="open" text @click="emit('drawerOpened')">
        <span class="tw:sr-only">Toutes les applications</span>
      </s-button>
    </div>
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
  transform: translateY(calc(100svh - var(--dock-height) - 4.625rem));
  transition: transform 0.7s v-bind("themeVars.cubicBezierEaseOut");

  &.hidden {
    transform: translateY(calc(100svh + 1.25rem));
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
    transform: translateY(calc(100svh - 10.375rem));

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
</style>
