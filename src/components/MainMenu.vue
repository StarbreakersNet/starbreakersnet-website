<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, useTemplateRef } from "vue";
import AppTile from "@/components/AppTile.vue";
import GlassPanel from "@/components/GlassPanel.vue";
import type { AimedApp } from "@/composables/useAimedApp";
import type { AppItem } from "@/models/AppItem";
import { useCatalogStore } from "@/stores/catalog";

/** Menu caché, pour laisser voir l'image */
const hidden = defineModel<boolean>("hidden", { required: true });

const { aimedApp } = defineProps<{
  aimedApp?: AppItem;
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

const dockApps = computed(() => catalog.apps.slice(0, DOCK_SIZE));
const otherApps = computed(() => catalog.apps.slice(DOCK_SIZE));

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
  <nav
    ref="menuRef"
    :class="{ hidden }"
    class="main-menu"
    @focusin="hidden = false"
    @keydown="handleKeydown($event)">
    <div class="tiles dock">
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
    </div>
    <div v-if="otherApps.length" class="tiles">
      <app-tile v-for="app in otherApps" :key="app.id" :app="app" />
    </div>
  </nav>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.main-menu {
  position: relative;
  width: var(--dock-width);
  margin: 0 auto;
  transition: translate 0.7s v-bind("themeVars.cubicBezierEaseOut");

  &.hidden {
    translate: 0 calc(var(--dock-height) + 4rem);
  }

  // Sous le dock, le fond reste sombre dans les deux thèmes
  .tiles {
    display: grid;
    grid-template-columns: repeat(v-bind(DOCK_SIZE), 1fr);
    gap: 1.25rem;
    padding: 0.625rem 1.25rem 2.75rem;
    color: #fff;
  }

  .dock {
    position: relative;
    height: var(--dock-height);
    padding: 1.25rem;
    color: v-bind("themeVars.textColor1");
  }

  // Le verre est à part : un backdrop-filter sur .dock aplatirait la perspective des tuiles
  .glass {
    position: absolute;
    inset: 0;
    border-radius: 2.5rem;
  }

  @media (max-width: variables.$sn-phone) {
    .tiles {
      gap: 1.25rem 0;
      padding: 0.75rem 0.375rem 1.5rem;
    }

    .dock {
      padding: 0.875rem 0.375rem 0.5rem;
    }

    .glass {
      border-radius: 2.25rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}
</style>
