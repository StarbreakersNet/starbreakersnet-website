<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconCheck, IconPencil, IconPhoto, IconPlus, IconRotate2, IconX } from "@tabler/icons-vue";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import GlassPanel from "@/components/GlassPanel.vue";
import HButton from "@/components/c/hButton.vue";
import HDropdown from "@/components/c/hDropdown.vue";
import HPopconfirm from "@/components/c/hPopconfirm.vue";
import HThemeProvider from "@/components/c/hThemeProvider.vue";
import BurohWallpaper from "@/components/widgets/BurohWallpaper.vue";
import WallpaperModal from "@/components/widgets/WallpaperModal.vue";
import WidgetFrame from "@/components/widgets/WidgetFrame.vue";
import WidgetGallery from "@/components/widgets/WidgetGallery.vue";
import WidgetGrid from "@/components/widgets/WidgetGrid.vue";
import WidgetSettingsModal from "@/components/widgets/WidgetSettingsModal.vue";
import { WIDGET_COMPONENTS } from "@/components/widgets/registry";
import { MEDIA_WIDGET_COLORS, WIDGET_COLORS } from "@/models/WidgetColors";
import { GRID_COLUMNS, MOBILE_COLUMNS, WIDGET_SIZES } from "@/models/WidgetSize";
import { mobileLayout } from "@/utils/widgetGrid";
import { WIDGET_DEFINITIONS } from "@/models/WidgetDefinition";
import { useUserStore } from "@/stores/user";
import { useWidgetsStore } from "@/stores/widgets";
import type { WallpaperAppearance } from "@/types/Wallpaper";
import type { GridItem, GridPosition, NewWidget } from "@/types/Widget";

const themeVars = useThemeVars();

// Buroh, page d'accueil à widgets à la manière du bureau de macOS : grille libre où l'on place
// et règle ses widgets.
// Sur petit écran, grille de 4 colonnes (deux petits widgets par ligne), avec sa propre disposition :
// déplacer un widget sur mobile ne change pas la disposition de l'ordinateur.

const GAP = 16;
const MOBILE_GAP = 14;
const MOBILE_QUERY = "(max-width: 980px)";

// Barre d'outils masquée après ce délai sans activité (souris, clavier, toucher)
const TOOLBAR_IDLE_DELAY = 1500;

const ACTIVITY_EVENTS = ["pointermove", "pointerdown", "keydown", "wheel"] as const;

const store = useWidgetsStore();
const user = useUserStore();

const editing = ref(false);
const configuredId = ref<string | null>(null);

// --- Petit écran

const mobileQuery = window.matchMedia(MOBILE_QUERY);
const isMobile = ref(mobileQuery.matches);

function handleMobileChange(event: MediaQueryListEvent) {
  isMobile.value = event.matches;
}

// --- Grille (voir components/widgets/WidgetGrid.vue)

const gridItems = computed<GridItem[]>(() => {
  const mobile = isMobile.value ? mobileLayout(store.widgets) : null;

  return store.widgets.map(widget => {
    const position = mobile?.get(widget.id) ?? { x: widget.x, y: widget.y };

    return { id: widget.id, ...position, ...WIDGET_SIZES[widget.size] };
  });
});

const widgetsById = computed(() => new Map(store.widgets.map(widget => [widget.id, widget])));

function handleMoved(positions: GridPosition[]) {
  store.move(positions, isMobile.value ? "mobile" : "desktop");
}

// --- Édition

const galleryOpen = ref(false);

const galleryLabel = computed(() =>
  galleryOpen.value ? "Fermer la galerie" : "Ajouter un widget"
);

function addWidget({ type, size }: NewWidget) {
  // Sur mobile, la galerie cache le widget qui vient d'être ajouté
  galleryOpen.value = !isMobile.value;

  const widget = store.add(type, size);

  // Un widget sans contenu par défaut s'ouvre directement sur ses réglages
  if (type === "links") {
    configuredId.value = widget.id;
  }
}

function closeSettings() {
  configuredId.value = null;
  store.stopGrowing();
}

function toggleEditing() {
  editing.value = !editing.value;
  galleryOpen.value = false;

  if (!editing.value) {
    configuredId.value = null;
  }
}

// --- Fond d'écran

const showWallpaper = ref(false);
const appearance = ref<WallpaperAppearance>({ kind: "gradient", backdrop: null });

// Miniature floue du fond pour le verre des widgets (voir utils/backdrop.ts)
const burohStyle = computed(() => {
  const backdrop = appearance.value.backdrop;

  return backdrop ? { "--wallpaper-backdrop": `url("${backdrop}")` } : {};
});

const widgetColors = computed(() => {
  const colors = appearance.value.kind === "gradient" ? WIDGET_COLORS : MEDIA_WIDGET_COLORS;

  return colors[user.settings.theme];
});

// --- Barre d'outils discrète : elle s'efface quand on ne fait rien, et revient au moindre
// mouvement de souris, appui sur une touche ou toucher. Toujours visible en mode édition.

const awake = ref(true);
const toolbarHovered = ref(false);
const toolbarFocused = ref(false);

let idleTimer: ReturnType<typeof setTimeout> | undefined;

function wake() {
  awake.value = true;

  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => (awake.value = false), TOOLBAR_IDLE_DELAY);
}

// Souris sortie de la fenêtre : la barre s'efface sans attendre
function sleep() {
  clearTimeout(idleTimer);

  awake.value = false;
  toolbarHovered.value = false;
}

// Seul le focus au clavier garde la barre affichée : après un clic, ou quand une fenêtre rend le
// focus à son bouton en se fermant, elle s'efface comme d'habitude
function handleToolbarFocusIn(event: FocusEvent) {
  toolbarFocused.value = (event.target as Element).matches(":focus-visible");
}

// --- Menu du clic droit sur le Buroh, comme sur macOS

const menu = ref({ show: false, x: 0, y: 0 });

const menuOptions = computed(() => [
  { key: "edit", label: editing.value ? "Terminer la modification" : "Modifier les widgets" },
  { key: "wallpaper", label: "Changer le fond d'écran…" },
]);

function handleContextMenu(event: MouseEvent) {
  // Menu du navigateur conservé sur les liens et les champs de saisie
  const onField = (event.target as Element).closest("a, input, textarea, [contenteditable]");

  if (!onField) {
    event.preventDefault();
    menu.value = { show: true, x: event.clientX, y: event.clientY };
  }
}

function handleMenuSelect(key: string) {
  menu.value.show = false;

  if (key === "edit") {
    toggleEditing();
  }

  if (key === "wallpaper") {
    showWallpaper.value = true;
  }
}

const toolbarVisible = computed(
  () =>
    editing.value ||
    awake.value ||
    toolbarHovered.value ||
    toolbarFocused.value ||
    showWallpaper.value ||
    menu.value.show
);

onMounted(() => {
  mobileQuery.addEventListener("change", handleMobileChange);

  wake();
  ACTIVITY_EVENTS.forEach(event => window.addEventListener(event, wake, { passive: true }));
  document.documentElement.addEventListener("mouseleave", sleep);
});

onBeforeUnmount(() => {
  mobileQuery.removeEventListener("change", handleMobileChange);

  clearTimeout(idleTimer);
  ACTIVITY_EVENTS.forEach(event => window.removeEventListener(event, wake));
  document.documentElement.removeEventListener("mouseleave", sleep);
});
</script>

<template>
  <main
    :class="{ editing, 'has-backdrop': !!appearance.backdrop }"
    :style="burohStyle"
    class="buroh"
    @contextmenu="handleContextMenu($event)">
    <buroh-wallpaper @appearance="appearance = $event" />
    <h-theme-provider :colors="widgetColors" :theme="user.settings.theme" class="widgets">
      <widget-grid
        :key="isMobile ? 'mobile' : 'desktop'"
        :class="{ mobile: isMobile }"
        :columns="isMobile ? MOBILE_COLUMNS : GRID_COLUMNS"
        :list="isMobile"
        :editable="editing"
        :gap="isMobile ? MOBILE_GAP : GAP"
        :items="gridItems"
        class="grid"
        @moved="handleMoved($event)">
        <template #item="{ id }">
          <widget-frame
            v-if="widgetsById.get(id)"
            :editing="editing"
            :label="WIDGET_DEFINITIONS[widgetsById.get(id)!.type].label"
            @configure="configuredId = id"
            @remove="store.remove(id)">
            <component
              :is="WIDGET_COMPONENTS[widgetsById.get(id)!.type].view"
              :settings="widgetsById.get(id)!.settings"
              :size="widgetsById.get(id)!.size"
              @fit="store.growIfCramped(id, $event)" />
          </widget-frame>
        </template>
      </widget-grid>
    </h-theme-provider>
    <div class="dock">
      <transition name="slide-up">
        <widget-gallery v-if="galleryOpen" @add="addWidget($event)" />
      </transition>
      <glass-panel
        :class="{ hidden: !toolbarVisible }"
        class="toolbar"
        thickness="thick"
        @focusin="handleToolbarFocusIn($event)"
        @focusout="toolbarFocused = false"
        @pointerenter="toolbarHovered = true"
        @pointerleave="toolbarHovered = false">
        <h-button quaternary @click="showWallpaper = true">
          <template #icon>
            <icon-photo />
          </template>
          <span class="label">Fond d'écran</span>
        </h-button>
        <h-button
          v-if="editing"
          :aria-expanded="galleryOpen"
          quaternary
          @click="galleryOpen = !galleryOpen">
          <template #icon>
            <component :is="galleryOpen ? IconX : IconPlus" />
          </template>
          <span class="label">{{ galleryLabel }}</span>
        </h-button>
        <h-popconfirm
          v-if="editing"
          negative-text="Annuler"
          positive-text="Réinitialiser"
          @positive-click="store.reset()">
          <template #trigger>
            <h-button quaternary>
              <template #icon>
                <icon-rotate2 />
              </template>
              <span class="label">Réinitialiser</span>
            </h-button>
          </template>
          Remplacer vos widgets par ceux d'origine ?
        </h-popconfirm>
        <h-button
          :quaternary="!editing"
          :type="editing ? 'primary' : 'default'"
          class="edit"
          @click="toggleEditing()">
          <template #icon>
            <component :is="editing ? IconCheck : IconPencil" />
          </template>
          <span class="label">{{ editing ? "Terminé" : "Modifier les widgets" }}</span>
        </h-button>
      </glass-panel>
    </div>
    <widget-settings-modal :widget-id="configuredId" @close="closeSettings()" />
    <wallpaper-modal v-model:show="showWallpaper" />
    <h-dropdown
      :options="menuOptions"
      :show="menu.show"
      :x="menu.x"
      :y="menu.y"
      placement="bottom-start"
      trigger="manual"
      @clickoutside="menu.show = false"
      @select="handleMenuSelect($event)" />
  </main>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.buroh {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 82.5rem;
  flex: 1;
  margin: 0 auto;
}

.widgets {
  display: flex;
  flex: 1;
  flex-direction: column;
}

// Photo : verre dépoli, avec la miniature floue du fond derrière chaque widget, alignée sur le
// fond (fixed). Calculée une fois, sans backdrop-filter.
.buroh.has-backdrop {
  // Un widget réduit décalerait la miniature : le navigateur ignore "fixed" sur un élément transformé
  --editing-scale: none;

  :deep(.widget .liquid-glass) {
    background:
      linear-gradient(var(--n-color), var(--n-color)),
      var(--wallpaper-backdrop) center / cover fixed;

    @media (prefers-reduced-transparency: reduce) {
      background: v-bind("themeVars.popoverColor");
    }
  }
}

.grid {
  flex: 1;
  // Demi-espace de la grille autour des widgets : on le reprend pour les aligner sur la page
  margin: calc(-1 * var(--grid-gap) / 2);
  margin-bottom: 0;
  --grid-gap: 1rem;

  &.mobile {
    --grid-gap: 0.875rem;
    align-self: center;
    width: calc(min(35rem, 100%) + var(--grid-gap));
  }
}

.dock {
  position: sticky;
  bottom: 1.25rem;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  margin-top: auto;
  pointer-events: none;

  > * {
    pointer-events: auto;
  }

  .gallery {
    width: min(100%, 65rem);
  }
}

.toolbar {
  border-radius: 2rem;
  display: flex;
  gap: 0.375rem;
  padding: 0.4375rem;
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;

  &.hidden {
    opacity: 0;
    transform: translateY(0.75rem) scale(0.96);
    pointer-events: none;
  }

  // Petit écran : icônes seules (libellés gardés pour les lecteurs d'écran), sauf le dernier bouton
  @media (max-width: variables.$sn-phone) {
    .n-button:not(.edit) {
      width: 3.125rem;
      padding: 0;

      :deep(.n-button__icon) {
        margin: 0;
      }

      .label {
        position: absolute;
        width: 0.0625rem;
        height: 0.0625rem;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    }
  }
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition:
    transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(1.5rem);
  opacity: 0;
}
</style>
