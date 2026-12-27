<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import HomeCarousel from "@/components/HomeCarousel.vue";
import MainMenu from "@/components/MainMenu.vue";
import PageBackdrop from "@/components/PageBackdrop.vue";
import { useAimedApp } from "@/composables/useAimedApp";
import { useTilt } from "@/composables/useTilt";
import { useWheelSteps } from "@/composables/useWheelSteps";

const isMenuHidden = ref(false);

const homeRef = useTemplateRef<HTMLElement>("homeRef");
const carouselRef = useTemplateRef<InstanceType<typeof HomeCarousel>>("carouselRef");

const { aimedApp, aim, release, hold } = useAimedApp();
const { tilt, releaseSoftly } = useTilt(homeRef, "parallax");
const { handleWheel } = useWheelSteps(moveMenu, canScroll);

/** Le menu défile normalement ; seule la molette vers le haut, quand il est déjà en bas, le cache */
function canScroll(deltaY: number) {
  const hasScrolled = (homeRef.value?.getBoundingClientRect().top ?? 0) < 0;

  return deltaY > 0 ? !isMenuHidden.value : hasScrolled;
}

function moveMenu(step: 1 | -1) {
  isMenuHidden.value = step === -1;
}

// Écouté sur le document : à l'arrivée sur la page, rien n'a encore le focus
function handleKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement;
  const home = homeRef.value;
  const isHere = target.contains(home) || home?.contains(target);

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
    <page-backdrop :class="{ 'menu-hidden': isMenuHidden }" class="stage">
      <home-carousel
        ref="carouselRef"
        :aimed-app="aimedApp"
        @text-entered="hold()"
        @text-left="release()" />
    </page-backdrop>
    <main-menu
      class="menu"
      v-model:hidden="isMenuHidden"
      :aimed-app="aimedApp"
      @aimed="aim($event)"
      @released="release()" />
  </main>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

:global(.view:has(> main.home)) {
  scrollbar-width: none;
}

.home {
  --dock-width: min(91.1vw, calc(128svh + 7.5rem));
  --dock-height: calc((var(--dock-width) - 7.5rem) / 5 * 0.6 + 2.5rem);
  --dock-bottom: 2.75rem;
  --slide-margin: calc((100vw - var(--dock-width)) / 2);
  --slide-bottom: calc(var(--bar-height) + var(--dock-height) + 4.875rem);
  --dots-bottom: calc(var(--bar-height) + var(--dock-height) + 2.375rem);

  position: relative;
  flex: 1 0 auto;
  padding-bottom: var(--bar-height);
  // Pas hidden : le navigateur ferait défiler le contenu du bloc pour montrer un bouton qui dépasse
  overflow: clip;

  @media (max-width: variables.$sn-phone) {
    --dock-width: calc(100vw - 1.5rem);
    --dock-height: 7rem;
    --dock-bottom: 1.5rem;
    --slide-margin: 1.375rem;
    --slide-bottom: calc(var(--bar-height) + 12rem);
    --dots-bottom: calc(var(--bar-height) + 8.875rem);
  }
}

// Pose le dock au bas de l'écran, au-dessus de la barre de Safari (svh)
.menu {
  margin-top: calc(100svh - var(--dock-height) - var(--dock-bottom));
}

.stage {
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
