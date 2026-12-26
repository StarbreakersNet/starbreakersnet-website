<script setup lang="ts">
import { useThemeVars } from "naive-ui";
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import HomeCarousel from "@/components/HomeCarousel.vue";
import MainMenu from "@/components/MainMenu.vue";
import { useAimedApp } from "@/composables/useAimedApp";
import { usePageColor } from "@/composables/usePageColor";
import { useSwipe, type SwipeDirection } from "@/composables/useSwipe";
import { useTilt } from "@/composables/useTilt";
import { useCatalogStore } from "@/stores/catalog";
import type { HomeLevel } from "@/types/HomeLevel";
import { getPanelColor } from "@/utils/slideColors";

const themeVars = useThemeVars();
const catalog = useCatalogStore();

const LEVELS: HomeLevel[] = ["image", "menu", "drawer"];

const level = ref<HomeLevel>("menu");
const currentSlide = ref(0);

const homeRef = useTemplateRef<HTMLElement>("homeRef");
const carouselRef = useTemplateRef<InstanceType<typeof HomeCarousel>>("carouselRef");

const { aimedApp, aim, release, hold } = useAimedApp();
const { tilt, releaseSoftly } = useTilt(homeRef, "parallax");
const { handleWheel, handleTouchStart, handleTouchEnd } = useSwipe(handleSwipe);

const pageColor = computed(() => {
  let color = catalog.slides[currentSlide.value]?.color ?? themeVars.value.brandDeepColor;

  if (level.value === "drawer") {
    // Celle du thème est translucide, et la page doit rester opaque
    color = `rgb(from ${themeVars.value.modalColor} r g b / 1)`;
  } else if (aimedApp.value) {
    color = getPanelColor(aimedApp.value.color);
  }

  return color;
});

usePageColor(pageColor);

function handleSwipe(direction: SwipeDirection) {
  const step = direction === "up" ? 1 : -1;

  level.value = LEVELS[LEVELS.indexOf(level.value) + step] ?? level.value;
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
    level.value = "menu";
  } else if (isHere && !event.defaultPrevented && level.value !== "drawer") {
    moveWithArrow(event.key);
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
    :class="level"
    class="home"
    @pointermove="tilt($event)"
    @touchend.passive="handleTouchEnd($event)"
    @touchstart.passive="handleTouchStart($event)"
    @wheel.passive="handleWheel($event)">
    <home-carousel
      ref="carouselRef"
      v-model:current="currentSlide"
      :aimed-app="aimedApp"
      :paused="level === 'drawer'"
      @text-entered="hold()"
      @text-left="release()" />
    <main-menu
      v-model:level="level"
      :aimed-app="aimedApp"
      @aimed="aim($event)"
      @released="release()" />
  </main>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.home {
  --dock-width: min(91.1vw, calc(128dvh + 7.5rem));
  --tile-width: calc((var(--dock-width) - 7.5rem) / 5);
  --tile-height: calc(var(--tile-width) * 0.6);
  --dock-height: calc(var(--tile-height) + 2.5rem);
  --slide-margin: calc((100vw - var(--dock-width)) / 2);
  --slide-bottom: calc(var(--dock-height) + 4.875rem);
  --dots-bottom: calc(var(--dock-height) + 2.375rem);

  position: relative;
  height: 100dvh;
  overflow: hidden;
  background: v-bind("themeVars.brandDeepColor");

  // Le menu et le carrousel gèrent eux-mêmes les glissements du doigt
  touch-action: pinch-zoom;

  &.image {
    --slide-bottom: 4rem;
    --dots-bottom: 0.875rem;
  }

  @media (max-width: variables.$sn-phone) {
    --dock-height: 7rem;
    --tile-width: 20%;
    --slide-margin: 1.375rem;
    --slide-bottom: 12rem;
    --dots-bottom: 8.875rem;

    &.image {
      --slide-bottom: 5.25rem;
      --dots-bottom: 1.625rem;
    }
  }
}
</style>
