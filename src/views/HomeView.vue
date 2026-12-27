<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import HomeCarousel from "@/components/HomeCarousel.vue";
import MainMenu from "@/components/MainMenu.vue";
import { useAimedApp } from "@/composables/useAimedApp";
import { useTilt } from "@/composables/useTilt";
import { useWheelSteps } from "@/composables/useWheelSteps";

const isMenuHidden = ref(false);

const homeRef = useTemplateRef<HTMLElement>("homeRef");
const carouselRef = useTemplateRef<InstanceType<typeof HomeCarousel>>("carouselRef");

// Et pas la page entière : les styles du menu seraient recalculés à chaque image, pour rien
const carouselElement = computed<HTMLElement | null>(() => carouselRef.value?.$el ?? null);

const { aimedApp, aim, release, hold } = useAimedApp();
const { tilt, releaseSoftly } = useTilt(carouselElement, "parallax");
const { handleWheel } = useWheelSteps(moveMenu, canScroll);

/** Seule la molette vers le haut, menu tout en bas, ne défile pas : elle le cache */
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
  <main
    ref="homeRef"
    :class="{ 'menu-hidden': isMenuHidden }"
    class="home"
    @pointermove="tilt($event)"
    @wheel="handleWheel($event)">
    <home-carousel
      ref="carouselRef"
      :aimed-app="aimedApp"
      @text-entered="hold()"
      @text-left="release()" />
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

  // S'arrête en haut de la page, puis sur chaque ligne d'apps. Sur un écran plus haut, une ligne dépasse deux
  // crans de molette : un seul cran reviendrait en arrière
  @media (max-height: 1150px) {
    scroll-snap-type: y proximity;
  }
}

// Mesures partagées par le menu et les textes des diapos, qui se posent au-dessus
.home {
  --bar-height: calc(100lvh - 100svh);
  --dock-width: min(91.1vw, calc(128svh + 7.5rem));
  --dock-height: calc((var(--dock-width) - 7.5rem) / 5 * 0.6 + 2.5rem);
  --dock-bottom: 2.75rem;
  --slide-margin: calc((100vw - var(--dock-width)) / 2);
  --slide-bottom: calc(var(--bar-height) + var(--dock-height) + 4.875rem);
  --dots-bottom: calc(var(--bar-height) + var(--dock-height) + 2.375rem);

  // Garde le carrousel, en z-index négatif, devant le fond de la page : il reste cliquable
  isolation: isolate;
  // Caché, le menu descend sous la page : sans cela, il la rallongerait
  overflow: clip;

  // Premier arrêt. Ni .home, plus haute que l'écran, ni le carrousel, en sticky, ne peuvent le porter
  &::before {
    content: "";
    position: absolute;
    height: 100svh;
    scroll-snap-align: start;
  }

  &.menu-hidden {
    --slide-bottom: calc(var(--bar-height) + 4rem);
    --dots-bottom: calc(var(--bar-height) + 0.875rem);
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
</style>
