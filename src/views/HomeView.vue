<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from "vue";
import HomeCarousel from "@/components/HomeCarousel.vue";
import MainMenu from "@/components/MainMenu.vue";
import { useAimedApp } from "@/composables/useAimedApp";
import { useSwipe, type SwipeDirection } from "@/composables/useSwipe";
import { useTilt } from "@/composables/useTilt";
import type { HomeLevel } from "@/types/HomeLevel";

const LEVELS: HomeLevel[] = ["image", "menu", "drawer"];

const level = ref<HomeLevel>("menu");

const homeRef = useTemplateRef<HTMLElement>("homeRef");
const carouselRef = useTemplateRef<InstanceType<typeof HomeCarousel>>("carouselRef");
const menuRef = useTemplateRef<InstanceType<typeof MainMenu>>("menuRef");

const { aimedApp, aim, release, hold } = useAimedApp();
const { tilt } = useTilt(homeRef, "parallax");
const { handleWheel, handleTouchStart, handleTouchEnd } = useSwipe(handleSwipe);

function handleSwipe(direction: SwipeDirection) {
  const current = LEVELS.indexOf(level.value);

  if (direction === "up") {
    level.value = LEVELS[current + 1] ?? level.value;
  } else if (direction === "down" && !menuRef.value?.isScrolled()) {
    level.value = LEVELS[current - 1] ?? level.value;
  } else if (level.value !== "drawer" && (direction === "left" || direction === "right")) {
    carouselRef.value?.move(direction === "left" ? 1 : -1);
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
    level.value = "menu";
  } else if (isHere && !event.defaultPrevented && level.value !== "drawer") {
    moveWithArrow(event.key);
  }
}

onMounted(() => document.addEventListener("keydown", handleKeydown));

onBeforeUnmount(() => document.removeEventListener("keydown", handleKeydown));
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
      :aimed-app="aimedApp"
      :paused="level === 'drawer'"
      class="scene"
      @text-entered="hold()"
      @text-left="release()" />
    <main-menu
      ref="menuRef"
      v-model:level="level"
      :aimed-app="aimedApp"
      @aimed="aim($event)"
      @released="release()" />
  </main>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.home {
  --dock-width: min(91.1vw, calc(128dvh + 120px));
  --tile-width: calc((var(--dock-width) - 120px) / 5);
  --tile-height: calc(var(--tile-width) * 0.6);
  --dock-height: calc(var(--tile-height) + 40px);
  --slide-margin: calc((100vw - var(--dock-width)) / 2);
  --slide-bottom: calc(var(--dock-height) + 78px);
  --dots-bottom: calc(var(--dock-height) + 38px);

  position: relative;
  height: 100dvh;
  overflow: hidden;
  background: var(--brand-deep-color);

  // Le menu et le carrousel gèrent eux-mêmes les glissements du doigt
  touch-action: pinch-zoom;

  .scene {
    transition:
      transform 0.7s var(--cubic-bezier-ease-out),
      filter 0.7s var(--cubic-bezier-ease-out);
  }

  &.drawer .scene {
    transform: scale(1.1);
    filter: blur(26px) saturate(1.2);
  }

  &.image {
    --slide-bottom: 64px;
    --dots-bottom: 14px;
  }

  @media (max-width: variables.$sn-phone) {
    --dock-height: 112px;
    --tile-width: 20%;
    --slide-margin: 22px;
    --slide-bottom: 192px;
    --dots-bottom: 142px;

    &.image {
      --slide-bottom: 84px;
      --dots-bottom: 26px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .scene {
      transition: none;
    }
  }
}
</style>
