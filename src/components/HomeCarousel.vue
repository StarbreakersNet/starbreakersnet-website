<script lang="ts" setup>
import { computed, ref } from "vue";
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from "@tabler/icons-vue";
import AppSlide from "@/components/AppSlide.vue";
import HButton from "@/components/c/hButton.vue";
import HThemeProvider from "@/components/c/hThemeProvider.vue";
import HomeSlide from "@/components/HomeSlide.vue";
import type { AppItem } from "@/models/AppItem";
import { useCatalogStore } from "@/stores/catalog";

const { aimedApp, paused = false } = defineProps<{
  /** App visée dans le menu : sa diapo recouvre le carrousel */
  aimedApp?: AppItem;
  /** Suspend le défilement automatique, par exemple derrière le tiroir */
  paused?: boolean;
}>();

const emit = defineEmits<{
  textEntered: [];
  textLeft: [];
}>();

// Le texte arrive en décalé après le panneau : sans durée donnée, Vue couperait sa fin
const SLIDE_DURATION = { enter: 1300, leave: 1000 };

const catalog = useCatalogStore();

const current = ref(0);
const direction = ref<"forward" | "backward">("forward");
const playing = ref(true);

const isRunning = computed(() => playing.value && !paused);

function show(index: number, towards: "forward" | "backward") {
  direction.value = towards;
  current.value = index;
}

function move(step: 1 | -1) {
  const count = catalog.slides.length;

  if (!aimedApp) {
    show((current.value + step + count) % count, step > 0 ? "forward" : "backward");
  }
}

function pick(index: number) {
  show(index, index > current.value ? "forward" : "backward");
}

function togglePlaying() {
  playing.value = !playing.value;
}

defineExpose({ move });
</script>

<template>
  <div class="home-carousel">
    <transition
      v-for="(slide, index) in catalog.slides"
      :key="slide.id"
      :duration="SLIDE_DURATION"
      :name="direction">
      <home-slide v-show="index === current" :slide="slide" class="slide" />
    </transition>
    <transition :name="aimedApp ? 'cover' : 'fade'">
      <app-slide
        v-if="aimedApp"
        :key="aimedApp.id"
        :app="aimedApp"
        class="slide"
        @text-entered="emit('textEntered')"
        @text-left="emit('textLeft')" />
    </transition>
    <h-theme-provider v-if="!aimedApp" :class="{ running: isRunning }" class="pages" theme="dark">
      <h-button
        v-for="(slide, index) in catalog.slides"
        :key="slide.id"
        :class="{ current: index === current }"
        class="page"
        text
        @click="pick(index)">
        <span class="dot">
          <!-- La fin de cette barre fait avancer le carrousel : l'arrêter arrête aussi le défilement -->
          <span v-if="index === current" class="progress" @animationend="move(1)" />
        </span>
      </h-button>
      <h-button class="toggle" text @click="togglePlaying()">
        <icon-player-pause-filled v-if="playing" />
        <icon-player-play-filled v-else />
      </h-button>
    </h-theme-provider>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.home-carousel {
  position: absolute;
  inset: 0;
  overflow: hidden;

  // Le panneau entre par un bord et pousse l'ancien, qui recule de 30 % seulement
  .forward-enter-active,
  .backward-enter-active {
    z-index: 2;
    animation: panel-in 1s var(--cubic-bezier-ease-in-out);

    :deep(.moving) {
      animation: text-in 1s var(--cubic-bezier-ease-in-out) var(--moving-delay, 0s) backwards;
    }
  }

  .forward-leave-active,
  .backward-leave-active {
    z-index: 1;
    animation: panel-out 1s var(--cubic-bezier-ease-in-out) both;

    :deep(.moving) {
      animation: text-out 1s var(--cubic-bezier-ease-in-out) both;
    }
  }

  .forward-enter-active,
  .forward-leave-active {
    --side: 1;
  }

  .backward-enter-active,
  .backward-leave-active {
    --side: -1;
  }

  .slide {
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
    height: 44px;
    transform: translateX(-50%);
    transition: bottom 0.6s var(--cubic-bezier-ease-out);
  }

  .page.n-button {
    min-width: 24px;
    height: 44px;
    padding: 0 6px;
    border-radius: 12px;
  }

  .toggle.n-button {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    font-size: 0.8125rem;
    opacity: 0.85;
  }

  .dot {
    display: block;
    width: 8px;
    height: 8px;
    overflow: hidden;
    border-radius: 4px;
    background: rgb(255 255 255 / 0.5);
    transition: width 0.4s var(--cubic-bezier-ease-out);
  }

  .page:hover .dot {
    background: #fff;
  }

  .current .dot {
    width: 30px;
    background: rgb(255 255 255 / 0.38) !important;
  }

  .progress {
    display: block;
    height: 100%;
    border-radius: 4px;
    background: #fff;
    animation: progress 15s linear both paused;
  }

  .running .progress {
    animation-play-state: running;
  }

  @media (prefers-reduced-motion: reduce) {
    .progress,
    .slide,
    .slide :deep(.moving) {
      animation: none !important;
    }
  }
}

@keyframes panel-in {
  from {
    transform: translateX(calc(var(--side) * 100%));
  }
}

@keyframes panel-out {
  to {
    transform: translateX(calc(var(--side) * -30%));
  }
}

@keyframes text-in {
  from {
    opacity: 0;
    filter: blur(10px);
    translate: calc(var(--side) * 40vw) 0;
  }
}

@keyframes text-out {
  to {
    opacity: 0;
    filter: blur(10px);
    translate: calc(var(--side) * -40vw) 0;
  }
}

@keyframes progress {
  from {
    transform: translateX(-100%);
  }
}
</style>
