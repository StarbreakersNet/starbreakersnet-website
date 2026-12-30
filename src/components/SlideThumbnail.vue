<script lang="ts" setup>
import { ref } from "vue";
import type { SlideItem } from "@/models/SlideItem";

const { slide } = defineProps<{
  slide: SlideItem;
}>();

// Le début d'une bande-annonce est souvent un écran noir
const PREVIEW_TIME = 8;

const failedSubject = ref<string>();
</script>

<template>
  <div class="slide-thumbnail">
    <img v-if="slide.brand" alt="" class="logo" src="/logo/logo-jaune.svg" />
    <template v-else>
      <video
        v-if="slide.videoSrc"
        :key="slide.videoSrc"
        :src="`${slide.videoSrc}#t=${PREVIEW_TIME}`"
        class="video"
        muted
        playsinline
        preload="metadata" />
      <img
        v-if="slide.subjectSrc && slide.subjectSrc !== failedSubject"
        :src="slide.subjectSrc"
        alt=""
        @error="failedSubject = slide.subjectSrc" />
    </template>
  </div>
</template>

<style lang="scss" scoped>
.slide-thumbnail {
  position: absolute;
  inset: 0;
  background: v-bind("slide.color");

  > * {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: 50% 100%;
  }

  .video {
    object-fit: cover;
  }

  .logo {
    inset: 20%;
    width: 60%;
    height: 60%;
  }
}
</style>
