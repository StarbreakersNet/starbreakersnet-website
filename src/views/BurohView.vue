<script lang="ts" setup>
import { IconCheck, IconPencil, IconPhoto, IconPlus, IconRotate2, IconX } from "@tabler/icons-vue";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import GlassPanel from "@/components/GlassPanel.vue";
import PageContainer from "@/components/PageContainer.vue";
import SButton from "@/components/c/sButton.vue";
import SDropdown from "@/components/c/sDropdown.vue";
import SFlex from "@/components/c/sFlex.vue";
import SPopconfirm from "@/components/c/sPopconfirm.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import BurohWallpaper from "@/components/widgets/BurohWallpaper.vue";
import WallpaperModal from "@/components/widgets/WallpaperModal.vue";
import WidgetFrame from "@/components/widgets/WidgetFrame.vue";
import WidgetGallery from "@/components/widgets/WidgetGallery.vue";
import WidgetGrid from "@/components/widgets/WidgetGrid.vue";
import WidgetSettingsModal from "@/components/widgets/WidgetSettingsModal.vue";
import { WIDGET_COMPONENTS } from "@/components/widgets/registry";
import { WIDGET_COLORS } from "@/models/WidgetColors";
import { GRID_COLUMNS, MOBILE_COLUMNS, WIDGET_SIZES } from "@/models/WidgetSize";
import { mobileLayout } from "@/utils/widgetGrid";
import { useUserStore } from "@/stores/user";
import { useWidgetsStore } from "@/stores/widgets";
import type { GridItem, GridPosition, NewWidget } from "@/types/Widget";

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

const widgetColors = computed(() => WIDGET_COLORS[user.settings.theme]);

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
  <div class="buroh-page" @contextmenu="handleContextMenu($event)">
    <buroh-wallpaper />
    <page-container>
      <main :class="{ editing }" class="buroh">
        <s-theme-provider :colors="widgetColors" :theme="user.settings.theme" class="widgets">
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
        </s-theme-provider>
        <s-flex :size="12" align="center" class="dock" vertical>
          <transition name="slide-up">
            <widget-gallery v-if="galleryOpen" @add="addWidget($event)" />
          </transition>
          <glass-panel
            :class="{ hidden: !toolbarVisible }"
            class="toolbar"
            thickness="thin"
            @focusin="handleToolbarFocusIn($event)"
            @focusout="toolbarFocused = false"
            @pointerenter="toolbarHovered = true"
            @pointerleave="toolbarHovered = false">
            <s-flex :size="6">
              <s-button quaternary @click="showWallpaper = true">
                <template #icon>
                  <icon-photo />
                </template>
                <span class="label">Fond d'écran</span>
              </s-button>
              <s-button
                v-if="editing"
                :aria-expanded="galleryOpen"
                quaternary
                @click="galleryOpen = !galleryOpen">
                <template #icon>
                  <component :is="galleryOpen ? IconX : IconPlus" />
                </template>
                <span class="label">{{ galleryLabel }}</span>
              </s-button>
              <s-popconfirm
                v-if="editing"
                negative-text="Annuler"
                positive-text="Réinitialiser"
                @positive-click="store.reset()">
                <template #trigger>
                  <s-button quaternary>
                    <template #icon>
                      <icon-rotate2 />
                    </template>
                    <span class="label">Réinitialiser</span>
                  </s-button>
                </template>
                Remplacer vos widgets par ceux d'origine ?
              </s-popconfirm>
              <s-button
                :quaternary="!editing"
                :type="editing ? 'primary' : 'default'"
                class="edit"
                @click="toggleEditing()">
                <template #icon>
                  <component :is="editing ? IconCheck : IconPencil" />
                </template>
                <span class="label">{{ editing ? "Terminé" : "Modifier les widgets" }}</span>
              </s-button>
            </s-flex>
          </glass-panel>
        </s-flex>
        <widget-settings-modal :widget-id="configuredId" @close="closeSettings()" />
        <wallpaper-modal v-model:show="showWallpaper" />
        <s-dropdown
          :options="menuOptions"
          :show="menu.show"
          :x="menu.x"
          :y="menu.y"
          placement="bottom-start"
          trigger="manual"
          @clickoutside="menu.show = false"
          @select="handleMenuSelect($event)" />
      </main>
    </page-container>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.buroh-page {
  --page-margin: 1.75rem;

  display: flex;
  flex: 1 0 auto;
  flex-direction: column;

  @media (max-width: variables.$sn-tablet) {
    --page-margin: 1.375rem;
  }
}

.buroh {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 82.5rem;
  flex: 1;
  margin: 0 auto;

  @media (max-width: variables.$sn-tablet) {
    max-width: 35rem;
  }
}

.widgets {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.grid {
  // Les widgets sont en position absolue : avec une base à 0, la hauteur que Gridstack donne à la grille
  // serait perdue, et la barre d'outils remonterait en bas de page
  flex: 1 0 auto;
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
  bottom: calc(var(--bar-height) + 1.25rem);
  z-index: 20;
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
