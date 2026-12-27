<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import HomeCarousel from "@/components/HomeCarousel.vue";
import MainMenu from "@/components/MainMenu.vue";
import { useAimedApp } from "@/composables/useAimedApp";
import { useTilt } from "@/composables/useTilt";
import { useWheelSteps } from "@/composables/useWheelSteps";

const isMenuHidden = ref(false);

const homeRef = useTemplateRef<HTMLElement>("homeRef");
const stageRef = useTemplateRef<HTMLElement>("stageRef");
const carouselRef = useTemplateRef<InstanceType<typeof HomeCarousel>>("carouselRef");

const { aimedApp, aim, release, hold } = useAimedApp();
const { tilt, releaseSoftly } = useTilt(stageRef, "parallax");
const { handleWheel } = useWheelSteps(moveMenu, canScroll);

/** La page défile normalement ; seule la molette vers le haut, déjà en haut, cache le menu */
function canScroll(deltaY: number) {
  return deltaY > 0 ? !isMenuHidden.value : window.scrollY > 0;
}

function moveMenu(step: 1 | -1) {
  isMenuHidden.value = step === -1;
}

// Écouté sur le document : à l'arrivée sur la page, rien n'a encore le focus
function handleKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement;
  const isHere = target === document.body || homeRef.value?.contains(target);

  if (isHere && !event.defaultPrevented) {
    if (event.key === "Escape") {
      isMenuHidden.value = false;
    } else if (event.key === "ArrowRight") {
      carouselRef.value?.move(1);
    } else if (event.key === "ArrowLeft") {
      carouselRef.value?.move(-1);
    }
  }
}

onMounted(() => {
  document.addEventListener("keydown", handleKeydown);
  // Sur la page entière : au-dessus de l'en-tête, la souris est encore dans la fenêtre
  document.documentElement.addEventListener("pointerleave", releaseSoftly);
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", handleKeydown);
  document.documentElement.removeEventListener("pointerleave", releaseSoftly);
});
</script>

<template>
  <main ref="homeRef" class="home" @pointermove="tilt($event)" @wheel="handleWheel($event)">
    <div ref="stageRef" :class="{ 'menu-hidden': isMenuHidden }" class="stage">
      <home-carousel
        ref="carouselRef"
        :aimed-app="aimedApp"
        @text-entered="hold()"
        @text-left="release()" />
    </div>
    <main-menu
      v-model:hidden="isMenuHidden"
      :aimed-app="aimedApp"
      @aimed="aim($event)"
      @released="release()" />
  </main>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

:global(:root:has(main.home)) {
  scrollbar-width: none;
}

.home {
  --full-height: 100lvh;
  --bar-height: calc(var(--full-height) - 100svh);
  --dock-width: min(91.1vw, calc(128svh + 7.5rem));
  --dock-height: calc((var(--dock-width) - 7.5rem) / 5 * 0.6 + 2.5rem);
  --dock-bottom: 2.75rem;
  --slide-margin: calc((100vw - var(--dock-width)) / 2);
  --slide-bottom: calc(var(--bar-height) + var(--dock-height) + 4.875rem);
  --dots-bottom: calc(var(--bar-height) + var(--dock-height) + 2.375rem);

  position: relative;
  min-height: var(--full-height);
  // Pose le dock au bas de l'écran, au-dessus de la barre de Safari (svh)
  padding-top: calc(100svh - var(--dock-height) - var(--dock-bottom));
  // Pas hidden : le navigateur ferait défiler le contenu du bloc pour montrer un bouton qui dépasse
  overflow: clip;

  // Sur iPhone, l'écran continue sous 100lvh, derrière la barre repliée (environ 58px)
  @supports (-webkit-touch-callout: none) {
    --full-height: calc(100lvh + 4rem);
  }

  @media (max-width: variables.$sn-phone) {
    --dock-width: calc(100vw - 1.5rem);
    --dock-height: 7rem;
    --dock-bottom: 1.5rem;
    --slide-margin: 1.375rem;
    --slide-bottom: calc(var(--bar-height) + 12rem);
    --dots-bottom: calc(var(--bar-height) + 8.875rem);
  }
}

.stage {
  position: absolute;
  inset: 0 0 auto;
  height: var(--full-height);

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
}
</style>
