<script lang="ts" setup>
import { IconX } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import { computed, useTemplateRef } from "vue";
import AppTile from "@/components/AppTile.vue";
import GlassPanel from "@/components/GlassPanel.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH2 from "@/components/c/sH2.vue";
import type { AimedApp } from "@/composables/useAimedApp";
import type { AppItem } from "@/models/AppItem";
import { useCatalogStore } from "@/stores/catalog";
import { ARROW_STEPS, DOCK_SIZE } from "@/utils/appTiles";

/** Menu caché, pour laisser voir l'image */
const hidden = defineModel<boolean>("hidden", { required: true });

const { open, aimedApp } = defineProps<{
  /** La page a défilé jusqu'au tiroir : toutes les tuiles sont à l'écran */
  open: boolean;
  aimedApp?: AppItem;
}>();

const emit = defineEmits<{
  aimed: [aimed: AimedApp];
  released: [];
  opened: [];
  closed: [];
}>();

const themeVars = useThemeVars();

const menuRef = useTemplateRef<HTMLElement>("menuRef");

const catalog = useCatalogStore();

const hasDrawer = computed(() => catalog.apps.length > DOCK_SIZE);

function getTiles() {
  return [...(menuRef.value?.querySelectorAll<HTMLElement>(".app-tile") ?? [])];
}

// Le doigt ne vise pas : il ouvre l'app directement
function handlePointerEnter(event: PointerEvent, app: AppItem, index: number) {
  if (event.pointerType === "mouse" && !open && !hidden.value && index < DOCK_SIZE) {
    emit("aimed", { app, source: "pointer" });
  }
}

function handleTileFocus(event: FocusEvent, app: AppItem, index: number) {
  if (!open && (event.target as HTMLElement).matches(":focus-visible")) {
    if (index < DOCK_SIZE) {
      emit("aimed", { app, source: "focus" });
    } else {
      emit("opened");
    }
  }
}

// Tiroir fermé, seul le haut des tuiles suivantes dépasse : elles ouvrent le tiroir, pas leur app
function handleTileClick(event: MouseEvent, index: number) {
  if (!open && index >= DOCK_SIZE) {
    event.preventDefault();
    emit("opened");
  }
}

/** Flèches du clavier d'une tuile à l'autre, comme sur une télécommande */
function handleKeydown(event: KeyboardEvent) {
  const tiles = getTiles();
  const current = tiles.indexOf(event.target as HTMLElement);
  const step = ARROW_STEPS[event.key];

  if (current >= 0 && step) {
    event.preventDefault();

    const next = tiles[current + step];

    // Tiroir fermé, c'est la page qui défile jusqu'à son arrêt, en douceur
    next?.focus({ preventScroll: !open });

    if (!next && event.key === "ArrowUp") {
      emit("closed");
    }
  }
}

/** Le tiroir se referme : le clavier ne reste pas sur un élément qui sort de l'écran */
function restoreFocus() {
  const tiles = getTiles();
  const focused = menuRef.value?.querySelector<HTMLElement>(":focus-visible");

  if (focused && !tiles.slice(0, DOCK_SIZE).includes(focused)) {
    tiles[0]?.focus({ preventScroll: true });
  }
}

defineExpose({ restoreFocus });
</script>

<template>
  <section ref="menuRef" :class="{ hidden, open, 'has-drawer': hasDrawer }" class="main-menu">
    <template v-if="hasDrawer">
      <glass-panel class="backdrop" thickness="thick" />
      <s-flex align="center" class="header" justify="space-between">
        <s-h2 class="title">Applications</s-h2>
        <s-button circle secondary @click="emit('closed')">
          <template #icon>
            <icon-x />
          </template>
          <span class="tw:sr-only">Fermer</span>
        </s-button>
      </s-flex>
    </template>
    <nav class="apps" @focusin="hidden = false" @keydown="handleKeydown($event)">
      <glass-panel class="dock" thickness="thin" />
      <app-tile
        v-for="(app, index) in catalog.apps"
        :key="app.id"
        :aimed="!hidden && app.id === aimedApp?.id"
        :app="app"
        @blur="emit('released')"
        @click.capture="handleTileClick($event, index)"
        @focus="handleTileFocus($event, app, index)"
        @pointerenter="handlePointerEnter($event, app, index)"
        @pointerleave="emit('released')" />
    </nav>
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

// Une seule grille de tuiles, qui monte avec la page. Fermé, sa première ligne est au bas de l'écran, sur le
// verre du menu ; le titre du tiroir est déjà au-dessus d'elle, invisible
.main-menu {
  // Le contour du menu, d'où part le fond du tiroir
  --dock-shape: inset(
    var(--drawer-header) var(--dock-margin) calc(100% - var(--drawer-header) - var(--dock-height))
      round var(--dock-radius)
  );
  --dock-radius: 2.5rem;

  position: relative;
  // Au-dessus de l'en-tête
  z-index: 101;
  padding: var(--drawer-header) 0 2rem;
  color: v-bind("themeVars.textColor1");
  pointer-events: none;
  transition: translate 0.7s v-bind("themeVars.cubicBezierEaseOut");

  &.has-drawer {
    min-height: var(--full-height);
    scroll-snap-align: start;
  }

  &.hidden {
    translate: 0 calc(var(--dock-height) + var(--dock-bottom) + 1.25rem);
  }

  .backdrop {
    position: absolute;
    inset: 0;
    opacity: 0;
    clip-path: var(--dock-shape);
    transition:
      opacity 0.2s,
      clip-path 0.4s v-bind("themeVars.cubicBezierEaseOut");
  }

  .header {
    position: absolute;
    top: 1.75rem;
    right: calc(var(--dock-margin) + 1.25rem);
    left: calc(var(--dock-margin) + 1.25rem);
    visibility: hidden;
    opacity: 0;
    transition: opacity 0.3s;
  }

  .title {
    font-size: clamp(1.875rem, 4vw, 2.125rem);
  }

  .apps {
    position: relative;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 1.875rem 1.25rem;
    margin: 0 var(--dock-margin);
    padding: 1.25rem;
    pointer-events: auto;
  }

  // Le verre est à part : un backdrop-filter sur .apps aplatirait la perspective des tuiles
  .dock {
    position: absolute;
    inset: 0 0 auto;
    height: var(--dock-height);
    border-radius: var(--dock-radius);
    transition: opacity 0.2s;
  }

  &.open {
    pointer-events: auto;

    .backdrop {
      opacity: 1;
      clip-path: inset(0 round 0);
    }

    .header {
      visibility: visible;
      opacity: 1;
    }

    .dock {
      opacity: 0;
    }
  }

  // Là où le navigateur le permet, le verre s'agrandit avec le doigt, au rythme des tuiles
  @supports (animation-timeline: scroll()) {
    .backdrop,
    .header,
    .dock,
    .app-tile:nth-of-type(n + 6) {
      animation: linear both;
      animation-timeline: scroll(root);
      animation-range: 0 var(--drawer-travel);
    }

    .backdrop {
      animation-name: grow;
    }

    .header {
      animation-name: show-title;
    }

    .dock {
      animation-name: hide-dock;
    }

    // Fermé, le nom de ces apps est posé sur l'image, pas sur le verre
    .app-tile:nth-of-type(n + 6) {
      animation-name: darken-name;
    }
  }

  @media (max-width: variables.$sn-phone) {
    --dock-radius: 2.25rem;

    .header {
      right: var(--slide-margin);
      left: var(--slide-margin);
    }

    .apps {
      gap: 1.25rem 0;
      padding: 0.875rem 0.375rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

@keyframes grow {
  from {
    opacity: 0;
    clip-path: var(--dock-shape);
  }

  20% {
    opacity: 1;
  }

  to {
    opacity: 1;
    clip-path: inset(0 round 0);
  }
}

@keyframes show-title {
  from,
  60% {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes hide-dock {
  from {
    opacity: 1;
  }

  30%,
  to {
    opacity: 0;
  }
}

@keyframes darken-name {
  from {
    color: #fff;
  }

  20%,
  to {
    color: v-bind("themeVars.textColor1");
  }
}
</style>
