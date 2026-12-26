<script setup lang="ts">
import { useThemeVars } from "naive-ui";
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import AppDrawer from "@/components/AppDrawer.vue";
import HomeCarousel from "@/components/HomeCarousel.vue";
import MainMenu from "@/components/MainMenu.vue";
import { useAimedApp } from "@/composables/useAimedApp";
import { usePageColor } from "@/composables/usePageColor";
import { useTilt } from "@/composables/useTilt";
import { useWheelSteps } from "@/composables/useWheelSteps";
import { useCatalogStore } from "@/stores/catalog";
import { DOCK_SIZE, moveBetweenTiles } from "@/utils/appTiles";
import { getPanelColor } from "@/utils/slideColors";

const themeVars = useThemeVars();
const catalog = useCatalogStore();

const isMenuHidden = ref(false);
// Vrai dès que le tiroir passe la moitié de l'écran
const isDrawerOpen = ref(false);
const currentSlide = ref(0);

const homeRef = useTemplateRef<HTMLElement>("homeRef");
const stageRef = useTemplateRef<HTMLElement>("stageRef");
const drawerRef = useTemplateRef<HTMLElement>("drawerRef");
const carouselRef = useTemplateRef<InstanceType<typeof HomeCarousel>>("carouselRef");
const menuRef = useTemplateRef<InstanceType<typeof MainMenu>>("menuRef");

const { aimedApp, aim, release, hold } = useAimedApp();
const { tilt, releaseSoftly } = useTilt(stageRef, "parallax");
const { handleWheel } = useWheelSteps(moveWithWheel, isInsideDrawer);

const hasDrawer = computed(() => catalog.apps.length > DOCK_SIZE);

const pageColor = computed(() => {
  let color = catalog.slides[currentSlide.value]?.color ?? themeVars.value.brandDeepColor;

  if (isDrawerOpen.value) {
    // Celle du thème est translucide, et la page doit rester opaque
    color = `rgb(from ${themeVars.value.modalColor} r g b / 1)`;
  } else if (aimedApp.value) {
    color = getPanelColor(aimedApp.value.color);
  }

  return color;
});

usePageColor(pageColor);

const drawerObserver = new IntersectionObserver(
  entries => {
    isDrawerOpen.value = entries.some(entry => entry.isIntersecting);
  },
  { rootMargin: "-50% 0px" }
);

function scrollToStop(stop: HTMLElement | null) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  stop?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
}

function openDrawer() {
  scrollToStop(drawerRef.value);
}

function closeDrawer() {
  scrollToStop(homeRef.value);

  if (drawerRef.value?.contains(document.activeElement)) {
    menuRef.value?.focus();
  }
}

function handleDrawerFocus() {
  if (!isDrawerOpen.value) {
    openDrawer();
  }
}

function handleStageFocus() {
  if (isDrawerOpen.value) {
    closeDrawer();
  }
}

/** Le tiroir occupe tout l'écran, et il lui reste des apps à montrer de ce côté */
function isInsideDrawer(deltaY: number) {
  const box = drawerRef.value?.getBoundingClientRect();
  const top = Math.round(box?.top ?? 1);
  const bottom = Math.round(box?.bottom ?? 0);

  return deltaY > 0 ? top <= 0 && bottom > window.innerHeight : top < 0;
}

function moveWithWheel(step: 1 | -1) {
  if (step === 1 && isMenuHidden.value) {
    isMenuHidden.value = false;
  } else if (step === 1) {
    openDrawer();
  } else if (isDrawerOpen.value) {
    closeDrawer();
  } else {
    isMenuHidden.value = true;
  }
}

function moveWithArrow(key: string) {
  if (key === "ArrowRight") {
    carouselRef.value?.move(1);
  } else if (key === "ArrowLeft") {
    carouselRef.value?.move(-1);
  }
}

// Écouté sur le document : à l'arrivée sur la page, rien n'a encore le focus
function handleKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement;
  const isHere = target === document.body || homeRef.value?.contains(target);

  if (homeRef.value) {
    moveBetweenTiles(event, homeRef.value);
  }

  if (isHere && !event.defaultPrevented && event.key === "Escape") {
    isMenuHidden.value = false;
    closeDrawer();
  } else if (isHere && !event.defaultPrevented && !isDrawerOpen.value) {
    moveWithArrow(event.key);
  }
}

onMounted(() => {
  document.addEventListener("keydown", handleKeydown);
  // Sur la page entière : au-dessus de l'en-tête, la souris est encore dans la fenêtre
  document.documentElement.addEventListener("pointerleave", releaseSoftly);

  if (drawerRef.value) {
    drawerObserver.observe(drawerRef.value);
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", handleKeydown);
  document.documentElement.removeEventListener("pointerleave", releaseSoftly);
  drawerObserver.disconnect();
});
</script>

<template>
  <main ref="homeRef" class="home" @pointermove="tilt($event)" @wheel="handleWheel($event)">
    <div
      ref="stageRef"
      :class="{ 'menu-hidden': isMenuHidden }"
      class="stage"
      @focusin="handleStageFocus()">
      <home-carousel
        ref="carouselRef"
        v-model:current="currentSlide"
        :aimed-app="aimedApp"
        :paused="isDrawerOpen"
        @text-entered="hold()"
        @text-left="release()" />
      <main-menu
        ref="menuRef"
        v-model:hidden="isMenuHidden"
        :aimed-app="aimedApp"
        @aimed="aim($event)"
        @drawer-opened="openDrawer()"
        @released="release()" />
    </div>
    <div v-if="hasDrawer" ref="drawerRef" class="drawer" @focusin="handleDrawerFocus()">
      <app-drawer @closed="closeDrawer()" />
    </div>
  </main>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

// Deux arrêts : le carrousel et son menu, puis le tiroir. C'est la page qui défile, seul moyen pour que
// les apps passent derrière les barres de Safari
:global(:root:has(main.home)) {
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
}

.home {
  position: relative;

  // Premier arrêt : .stage ne peut pas le porter, sa place change pendant le défilement. Pas plus haut
  // que l'écran (svh), sinon la page pourrait s'arrêter quelques pixels trop bas
  &::before {
    content: "";
    position: absolute;
    inset: 0 0 auto;
    height: 100svh;
    scroll-snap-align: start;
  }
}

.drawer {
  scroll-snap-align: start;
}

// Reste en place pendant que le tiroir monte par-dessus. Le menu et le texte se posent au-dessus de la
// barre de Safari (svh), et l'image continue derrière elle
.stage {
  --bar-height: calc(100lvh - 100svh);
  --dock-width: min(91.1vw, calc(128svh + 7.5rem));
  --tile-width: calc((var(--dock-width) - 7.5rem) / 5);
  --tile-height: calc(var(--tile-width) * 0.6);
  --dock-height: calc(var(--tile-height) + 2.5rem);
  --slide-margin: calc((100vw - var(--dock-width)) / 2);
  --slide-bottom: calc(var(--bar-height) + var(--dock-height) + 4.875rem);
  --dots-bottom: calc(var(--bar-height) + var(--dock-height) + 2.375rem);

  position: sticky;
  top: 0;
  height: calc(100svh + var(--bar-height));
  // Pas hidden : le navigateur ferait défiler le contenu du bloc pour montrer un bouton qui dépasse
  overflow: clip;
  background: v-bind("themeVars.brandDeepColor");

  // Le carrousel gère lui-même les glissements sur le côté
  touch-action: pan-y pinch-zoom;

  // Sur iPhone, l'écran continue sous 100lvh, derrière la barre repliée (environ 58px)
  @supports (-webkit-touch-callout: none) {
    --bar-height: calc(100lvh - 100svh + 4rem);
  }

  &.menu-hidden {
    --slide-bottom: calc(var(--bar-height) + 4rem);
    --dots-bottom: calc(var(--bar-height) + 0.875rem);
  }

  @media (max-width: variables.$sn-phone) {
    --dock-height: 7rem;
    --tile-width: 20%;
    --slide-margin: 1.375rem;
    --slide-bottom: calc(var(--bar-height) + 12rem);
    --dots-bottom: calc(var(--bar-height) + 8.875rem);

    &.menu-hidden {
      --slide-bottom: calc(var(--bar-height) + 5.25rem);
      --dots-bottom: calc(var(--bar-height) + 1.625rem);
    }
  }
}
</style>
