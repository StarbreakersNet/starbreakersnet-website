<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import HomeCarousel from "@/components/HomeCarousel.vue";
import MainMenu from "@/components/MainMenu.vue";
import { useAimedApp } from "@/composables/useAimedApp";
import { useTilt } from "@/composables/useTilt";
import { useWheelSteps } from "@/composables/useWheelSteps";

const isMenuHidden = ref(false);
// Vrai dès que les tuiles ont fait la moitié du chemin
const isDrawerOpen = ref(false);

const homeRef = useTemplateRef<HTMLElement>("homeRef");
const stageRef = useTemplateRef<HTMLElement>("stageRef");
const travelRef = useTemplateRef<HTMLElement>("travelRef");
const carouselRef = useTemplateRef<InstanceType<typeof HomeCarousel>>("carouselRef");
const menuRef = useTemplateRef<InstanceType<typeof MainMenu>>("menuRef");

const { aimedApp, aim, release, hold } = useAimedApp();
const { tilt, releaseSoftly } = useTilt(stageRef, "parallax");
const { handleWheel } = useWheelSteps(moveWithWheel, isInsideDrawer);

const drawerObserver = new IntersectionObserver(
  entries => {
    isDrawerOpen.value = entries.every(entry => entry.intersectionRatio < 0.5);
  },
  { threshold: 0.5 }
);

function scrollPage(top: number) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.scrollTo({ top, behavior: reducedMotion ? "instant" : "smooth" });
}

function openDrawer() {
  scrollPage(travelRef.value?.offsetHeight ?? 0);
}

function closeDrawer() {
  scrollPage(0);
  menuRef.value?.restoreFocus();
}

function handleStageFocus() {
  if (isDrawerOpen.value) {
    closeDrawer();
  }
}

/** Le tiroir occupe tout l'écran, et il lui reste des apps à montrer de ce côté */
function isInsideDrawer(deltaY: number) {
  const top = Math.round(travelRef.value?.getBoundingClientRect().bottom ?? 0);
  const bottom = Math.round(homeRef.value?.getBoundingClientRect().bottom ?? 0);

  return deltaY > 0 ? top <= 0 && bottom > window.innerHeight : top < 0;
}

function moveWithWheel(step: 1 | -1) {
  if (step === 1 && isMenuHidden.value) {
    isMenuHidden.value = false;
  } else if (step === 1 && !isDrawerOpen.value) {
    openDrawer();
  } else if (step === -1 && isDrawerOpen.value) {
    closeDrawer();
  } else if (step === -1) {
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

  if (travelRef.value) {
    drawerObserver.observe(travelRef.value);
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
        :aimed-app="aimedApp"
        :paused="isDrawerOpen"
        @text-entered="hold()"
        @text-left="release()" />
    </div>
    <div ref="travelRef" class="travel" />
    <main-menu
      ref="menuRef"
      v-model:hidden="isMenuHidden"
      :aimed-app="aimedApp"
      :open="isDrawerOpen"
      @aimed="aim($event)"
      @closed="closeDrawer()"
      @opened="openDrawer()"
      @released="release()" />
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
  --full-height: 100lvh;
  --bar-height: calc(var(--full-height) - 100svh);
  --dock-width: min(91.1vw, calc(128svh + 7.5rem));
  --dock-height: calc((var(--dock-width) - 7.5rem) / 5 * 0.6 + 2.5rem);
  --dock-bottom: 2.75rem;
  --drawer-header: 5.25rem;
  --drawer-travel: calc(100svh - var(--drawer-header) - var(--dock-height) - var(--dock-bottom));
  --dock-margin: calc((100vw - var(--dock-width)) / 2);
  --slide-margin: var(--dock-margin);
  --slide-bottom: calc(var(--bar-height) + var(--dock-height) + 4.875rem);
  --dots-bottom: calc(var(--bar-height) + var(--dock-height) + 2.375rem);

  position: relative;
  min-height: var(--full-height);
  // Pas hidden : le navigateur ferait défiler le contenu du bloc pour montrer un bouton qui dépasse
  overflow: clip;

  // Sur iPhone, l'écran continue sous 100lvh, derrière la barre repliée (environ 58px)
  @supports (-webkit-touch-callout: none) {
    --full-height: calc(100lvh + 4rem);
  }

  @media (max-width: variables.$sn-phone) {
    --dock-height: 7rem;
    --dock-bottom: 1.5rem;
    --dock-margin: 0.75rem;
    --slide-margin: 1.375rem;
    --slide-bottom: calc(var(--bar-height) + 12rem);
    --dots-bottom: calc(var(--bar-height) + 8.875rem);
  }
}

// Le chemin des tuiles, du bas de l'écran jusqu'au tiroir. Porte aussi le premier arrêt
.travel {
  height: var(--drawer-travel);
  scroll-snap-align: start;
}

// Reste en place pendant que les tuiles montent par-dessus. Le texte se pose au-dessus de la barre de
// Safari (svh), et l'image continue derrière elle
.stage {
  position: sticky;
  top: 0;
  height: var(--full-height);
  margin-bottom: calc(var(--full-height) * -1);
  overflow: clip;

  // Le carrousel gère lui-même les glissements sur le côté
  touch-action: pan-y pinch-zoom;

  &.menu-hidden {
    --slide-bottom: calc(var(--bar-height) + 4rem);
    --dots-bottom: calc(var(--bar-height) + 0.875rem);

    @media (max-width: variables.$sn-phone) {
      --slide-bottom: calc(var(--bar-height) + 5.25rem);
      --dots-bottom: calc(var(--bar-height) + 1.625rem);
    }
  }

  // Safari sur iPhone coupe un élément sticky au ras de sa barre. L'image défile donc avec la page, et
  // cette animation la ramène d'autant
  @supports (-webkit-touch-callout: none) and (animation-timeline: scroll()) {
    position: relative;
    animation: follow linear both;
    animation-timeline: scroll(root);
    animation-range: 0 1000svh;
  }
}

@keyframes follow {
  to {
    translate: 0 1000svh;
  }
}
</style>
