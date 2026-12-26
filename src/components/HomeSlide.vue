<script lang="ts" setup>
import { computed, ref } from "vue";
import HButton from "@/components/c/hButton.vue";
import SlidePanel from "@/components/SlidePanel.vue";
import type { SlideItem } from "@/models/SlideItem";
import { getSlideColors } from "@/utils/slideColors";

const { slide } = defineProps<{
  slide: SlideItem;
}>();

// Certains sujets viennent du site de l'éditeur du jeu, qui peut les retirer
const subjectFailed = ref(false);

const hasSubject = computed(() => Boolean(slide.subjectSrc) && !subjectFailed.value);

// Sans couleur d'action, le bouton principal garde le jaune des Starbreakers
const colors = computed(() =>
  slide.brand ? { bodyColor: slide.color } : getSlideColors(slide.color)
);
</script>

<template>
  <slide-panel
    :class="slide.layout"
    :colors
    :description="slide.description"
    :heading="slide.brand ? 'h1' : 'h2'"
    :layout="slide.layout"
    :narrow="hasSubject"
    :title="slide.title"
    class="home-slide">
    <template #background>
      <template v-if="slide.brand">
        <img alt="" class="sky-map" src="/home/sky-map.svg" />
        <img alt="Logo des Starbreakers" class="logo moving" src="/logo/logo-jaune.svg" />
      </template>
      <video
        v-else-if="slide.videoSrc"
        :src="slide.videoSrc"
        autoplay
        class="video"
        loop
        muted
        playsinline />
    </template>
    <template v-if="hasSubject" #subject>
      <img :src="slide.subjectSrc" alt="" class="subject moving" @error="subjectFailed = true" />
    </template>
    <template #actions>
      <h-button
        v-for="action in slide.actions"
        :key="action.label"
        :href="action.externalLink"
        :secondary="!action.primary"
        :type="action.primary ? 'primary' : 'default'"
        rel="noopener"
        tag="a"
        target="_blank">
        <template #icon>
          <component :is="action.icon" />
        </template>
        {{ action.label }}
      </h-button>
    </template>
  </slide-panel>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.home-slide {
  .video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .sky-map,
  .logo {
    --map-size: 124vmin;

    position: absolute;
    top: 28dvh;
    left: 50vw;
    max-width: none;
  }

  .sky-map {
    width: var(--map-size);
    height: var(--map-size);
    margin: calc(var(--map-size) / -2) 0 0 calc(var(--map-size) / -2);
    opacity: 0.42;
    transform: translate(
      calc(var(--parallax-x, 0) * -0.375rem),
      calc(var(--parallax-y, 0) * -0.375rem)
    );
    animation: map-turn 400s linear infinite;
  }

  .logo {
    width: calc(var(--map-size) * 0.205);
    height: calc(var(--map-size) * 0.205);
    margin: calc(var(--map-size) * -0.1025) 0 0 calc(var(--map-size) * -0.1025);
    transform: translate(
      calc(var(--parallax-x, 0) * -0.875rem),
      calc(var(--parallax-y, 0) * -0.875rem)
    );
  }

  .subject {
    position: absolute;
    right: 1vw;
    bottom: 0;
    width: 54vw;
    max-width: none;
    height: 88dvh;
    object-fit: contain;
    object-position: 50% 100%;
    transform: translate(
      calc(var(--parallax-x, 0) * -0.75rem),
      calc(var(--parallax-y, 0) * -0.375rem)
    );
  }

  &.right .subject {
    right: auto;
    left: 1vw;
  }

  @media (max-aspect-ratio: 1 / 1) {
    .video {
      height: 62dvh;
    }

    .sky-map,
    .logo {
      --map-size: min(300vw, 150dvh);

      top: 32dvh;
    }

    .subject,
    &.right .subject {
      right: auto;
      bottom: 36dvh;
      left: -6vw;
      width: 112vw;
      height: 52dvh;
    }
  }

  @media (max-width: variables.$sn-phone) and (max-height: 700px) {
    .video {
      height: 50dvh;
    }

    .sky-map,
    .logo {
      --map-size: 150vmin;

      top: 26dvh;
    }

    .subject,
    &.right .subject {
      bottom: 46dvh;
      height: 44dvh;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sky-map {
      animation: none;
    }
  }
}

@keyframes map-turn {
  to {
    rotate: 360deg;
  }
}
</style>
