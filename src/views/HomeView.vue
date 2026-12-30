<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import HomeAnnouncement from "@/components/HomeAnnouncement.vue";
import HomeCarousel from "@/components/HomeCarousel.vue";
import MainMenu from "@/components/MainMenu.vue";
import { useAimedApp } from "@/composables/useAimedApp";
import { useTilt } from "@/composables/useTilt";

const homeRef = useTemplateRef<HTMLElement>("homeRef");
const carouselRef = useTemplateRef<InstanceType<typeof HomeCarousel>>("carouselRef");

// Et pas la page entière : les styles du menu seraient recalculés à chaque image, pour rien
const carouselElement = computed<HTMLElement | null>(() => carouselRef.value?.$el ?? null);

const { aimedApp, aim, release, hold } = useAimedApp();
const { tilt, releaseSoftly } = useTilt(carouselElement, "parallax");

// Écouté sur le document : à l'arrivée sur la page, rien n'a encore le focus
function handleKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement;
  const isHere = target === document.body || homeRef.value?.contains(target);

  if (isHere && !event.defaultPrevented) {
    if (event.key === "ArrowRight") {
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
  <main ref="homeRef" class="home" @pointermove="tilt($event)">
    <home-carousel
      ref="carouselRef"
      :aimed-app="aimedApp"
      @text-entered="hold()"
      @text-left="release()" />
    <home-announcement />
    <main-menu :aimed-app="aimedApp" @aimed="aim($event)" @released="release()" />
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

.home {
  @include variables.sn-home-measures;

  // Garde le carrousel, en z-index négatif, devant le fond de la page : il reste cliquable
  isolation: isolate;

  // Premier arrêt. Ni .home, plus haute que l'écran, ni le carrousel, en sticky, ne peuvent le porter
  &::before {
    content: "";
    position: absolute;
    height: 100svh;
    scroll-snap-align: start;
  }
}
</style>
