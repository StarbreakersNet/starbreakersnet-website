<script lang="ts" setup>
import { computed } from "vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import { usePendingCapture } from "@/composables/usePendingCapture";
import { useGalleryStore } from "@/stores/gallery";
import type { GalleryItem } from "@/types/GalleryItem";
import { getClipPlayerUrl } from "@/utils/clips";

// Une capture en grand, ou le lecteur d'un clip
const { item, autoplay = false } = defineProps<{
  item: GalleryItem;
  autoplay?: boolean;
}>();

const gallery = useGalleryStore();
const pendingUrl = usePendingCapture(() => item);

const source = computed(() =>
  item.capture && item.status === "published"
    ? gallery.getCaptureUrl(item.capture)
    : pendingUrl.value
);

// Garde sa place à l'image, dont l'adresse arrive après la fiche
const ratio = computed(() =>
  item.capture ? `${item.capture.width} / ${item.capture.height}` : "auto"
);
</script>

<template>
  <s-skeleton v-if="item.capture && source === undefined" class="gallery-media loading" />
  <s-empty v-else-if="source === ''" description="Fichier introuvable." />
  <img
    v-else-if="item.capture"
    :alt="item.title"
    :height="item.capture.height"
    :src="source"
    :width="item.capture.width"
    class="gallery-media picture" />
  <iframe
    v-else-if="item.clip"
    :src="getClipPlayerUrl(item.clip, autoplay)"
    :title="item.title"
    allow="autoplay; encrypted-media; picture-in-picture"
    allowfullscreen
    class="gallery-media player" />
</template>

<style lang="scss" scoped>
.gallery-media {
  display: block;
  width: 100%;
  border: none;
  border-radius: 1rem;

  &.picture {
    height: auto;
    max-height: calc(100svh - 13rem);
    object-fit: contain;
  }

  &.loading {
    height: auto;
    aspect-ratio: v-bind("ratio");
  }

  &.player {
    aspect-ratio: 16 / 9;
  }
}
</style>
