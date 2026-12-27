<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, ref, useTemplateRef } from "vue";
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from "@tabler/icons-vue";
import AppSlide from "@/components/AppSlide.vue";
import SButton from "@/components/c/sButton.vue";
import SCarousel from "@/components/c/sCarousel.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import HomeSlide from "@/components/HomeSlide.vue";
import type { AppItem } from "@/models/AppItem";
import { useCatalogStore } from "@/stores/catalog";
import { useUserStore } from "@/stores/user";

const { aimedApp } = defineProps<{
  /** App visée dans le menu : sa diapo recouvre le carrousel */
  aimedApp?: AppItem;
}>();

const emit = defineEmits<{
  textEntered: [];
  textLeft: [];
}>();

const themeVars = useThemeVars();

// Celle du panneau ; le texte arrive en même temps, avec un léger décalage
const SLIDE_DURATION = "1000ms";
const SLIDE_INTERVAL = 15000;

const catalog = useCatalogStore();
const user = useUserStore();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const carouselRef = useTemplateRef<InstanceType<typeof SCarousel>>("carouselRef");

const current = ref(0);
const playing = ref(!reducedMotion);

const isRunning = computed(() => playing.value && !aimedApp);
/** Thème de la diapo affichée, pour ce qui est posé dessus */
const theme = computed(() =>
  !aimedApp && catalog.slides[current.value]?.brand ? user.settings.theme : "dark"
);

// Naive UI double la première et la dernière diapo pour boucler : un état porté par la diapo elle-même
// vaut aussi pour son double, contrairement aux classes "prev" et "next" de Naive UI
function getSide(index: number) {
  const count = catalog.slides.length;
  const distance = (index - current.value + count) % count;

  if (distance === 0) {
    return "current";
  }
  return distance > count / 2 ? "before" : "after";
}

function move(step: 1 | -1) {
  if (!aimedApp && step > 0) {
    carouselRef.value?.next();
  } else if (!aimedApp) {
    carouselRef.value?.prev();
  }
}

function togglePlaying() {
  playing.value = !playing.value;
}

defineExpose({ move, theme });
</script>

<template>
  <div class="home-carousel">
    <!-- transitionend.stop : Naive UI prendrait la fin d'une transition du contenu pour celle du panneau -->
    <s-carousel
      ref="carouselRef"
      v-model:current-index="current"
      :autoplay="isRunning"
      :interval="SLIDE_INTERVAL"
      :transition-style="{ transitionDuration: reducedMotion ? '0ms' : SLIDE_DURATION }"
      draggable>
      <home-slide
        v-for="(slide, index) in catalog.slides"
        :key="slide.id"
        :class="getSide(index)"
        :slide="slide"
        @transitionend.stop />
      <template #dots="{ to }">
        <s-theme-provider :class="{ running: isRunning }" :theme class="pages">
          <s-button
            v-for="(slide, index) in catalog.slides"
            :key="slide.id"
            :class="{ current: index === current }"
            class="page"
            text
            @click="to(index)">
            <span class="dot">
              <span v-if="index === current" class="progress" />
            </span>
          </s-button>
          <s-button class="toggle" text @click="togglePlaying()">
            <icon-player-pause-filled v-if="playing" />
            <icon-player-play-filled v-else />
          </s-button>
        </s-theme-provider>
      </template>
    </s-carousel>
    <transition :name="aimedApp ? 'cover' : 'fade'">
      <app-slide
        v-if="aimedApp"
        :key="aimedApp.id"
        :app="aimedApp"
        @text-entered="emit('textEntered')"
        @text-left="emit('textLeft')" />
    </transition>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.home-carousel {
  position: sticky;
  top: 0;
  // Sans z-index négatif, Safari le prend pour une barre fixe et peint les bords de l'écran de sa couleur
  z-index: -1;
  height: 100lvh;
  overflow: hidden;
  mask-image: variables.$sn-edge-fade;

  // Le texte arrive du côté d'où vient sa diapo, et repart par celui où elle va
  .home-slide :deep(.moving) {
    transition:
      translate 1s v-bind("themeVars.cubicBezierEaseInOut") var(--moving-delay, 0s),
      opacity 1s v-bind("themeVars.cubicBezierEaseInOut") var(--moving-delay, 0s),
      filter 1s v-bind("themeVars.cubicBezierEaseInOut") var(--moving-delay, 0s),
      visibility 1s;
  }

  .current {
    :deep(.title) {
      --moving-delay: 0.1s;
    }

    :deep(.description) {
      --moving-delay: 0.2s;
    }

    :deep(.actions) {
      --moving-delay: 0.3s;
    }
  }

  // "visibility" retire du parcours au clavier les boutons des diapos hors de l'écran
  :is(.before, .after) :deep(.moving) {
    visibility: hidden;
    opacity: 0;
    filter: blur(10px);
  }

  .before :deep(.moving) {
    translate: -40vw 0;
  }

  .after :deep(.moving) {
    translate: 40vw 0;
  }

  .app-slide {
    z-index: 3;
  }

  .cover-enter-active,
  .fade-enter-active,
  .fade-leave-active {
    z-index: 4;
    transition: opacity 0.4s ease-out;
  }

  // D'une app à l'autre, l'ancienne reste dessous le temps du fondu : le carrousel ne transparaît pas
  .cover-leave-active {
    transition: visibility 0.4s;
  }

  .cover-leave-to {
    visibility: hidden;
  }

  .cover-enter-from,
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }

  .pages {
    position: absolute;
    bottom: var(--dots-bottom);
    left: 50%;
    z-index: 5;
    display: flex;
    align-items: center;
    height: 2.75rem;
    transform: translateX(-50%);
    transition: bottom 0.6s v-bind("themeVars.cubicBezierEaseOut");
  }

  .page.n-button {
    min-width: 1.5rem;
    height: 2.75rem;
    padding: 0 0.375rem;
    border-radius: 0.75rem;
    color: inherit;
  }

  .toggle.n-button {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 0.75rem;
    font-size: 0.8125rem;
    opacity: 0.85;
  }

  .dot {
    display: block;
    width: 0.5rem;
    height: 0.5rem;
    overflow: hidden;
    border-radius: 0.25rem;
    background: color-mix(in srgb, currentcolor 50%, transparent);
    transition: width 0.4s v-bind("themeVars.cubicBezierEaseOut");
  }

  .page:hover .dot {
    background: currentcolor;
  }

  .current .dot {
    width: 1.875rem;
    background: color-mix(in srgb, currentcolor 38%, transparent) !important;
  }

  .progress {
    display: block;
    height: 100%;
    border-radius: 0.25rem;
    background: currentcolor;
  }

  // La barre suit le défilement automatique, que Naive UI arrête sous la souris et relance de zéro
  .running .progress {
    animation: progress 15s linear;
  }

  .n-carousel:hover .progress {
    animation: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .home-slide :deep(.moving) {
      transition: none;
    }
  }
}

@keyframes progress {
  from {
    transform: translateX(-100%);
  }
}
</style>
