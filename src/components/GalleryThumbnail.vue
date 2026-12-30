<script lang="ts" setup>
import { IconBrandTwitch, IconPhotoOff, IconPlayerPlayFilled } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import { computed, ref, watch } from "vue";
import { usePendingCapture } from "@/composables/usePendingCapture";
import { useGalleryStore } from "@/stores/gallery";
import type { GalleryItem } from "@/types/GalleryItem";
import { getClipThumbnailUrl } from "@/utils/clips";

const { item } = defineProps<{
  item: GalleryItem;
}>();

const themeVars = useThemeVars();
const gallery = useGalleryStore();

const pendingUrl = usePendingCapture(() => item, true);
const failures = ref(0);

// La vignette puis, si elle ne se charge pas, l'original
const sources = computed(() => {
  const { capture, clip } = item;

  if (pendingUrl.value) {
    return [pendingUrl.value];
  }
  if (capture && item.status === "published") {
    return [gallery.getCaptureUrl(capture, true), gallery.getCaptureUrl(capture)];
  }
  return clip ? [getClipThumbnailUrl(clip)].filter(url => url !== null) : [];
});

watch(sources, (next, previous) => {
  if (next.join() !== previous.join()) {
    failures.value = 0;
  }
});
</script>

<template>
  <div class="gallery-thumbnail">
    <img
      v-if="sources[failures]"
      :alt="item.title"
      :src="sources[failures]"
      class="picture"
      loading="lazy"
      @error="failures++" />
    <icon-photo-off
      v-else-if="!item.clip && (item.status !== 'pending' || pendingUrl === '')"
      class="mark" />
    <span v-if="item.clip" class="play">
      <icon-brand-twitch v-if="item.clip.provider === 'twitch'" />
      <icon-player-play-filled v-else />
    </span>
  </div>
</template>

<style lang="scss" scoped>
.gallery-thumbnail {
  position: relative;
  display: grid;
  grid-template-rows: 100%;
  place-items: center;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  container-type: inline-size;
  background: v-bind("themeVars.brandDeepColor");
  color: #fff;

  .picture {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .mark {
    font-size: 22cqw;
    opacity: 0.35;
  }

  .play {
    position: absolute;
    display: grid;
    place-items: center;
    width: 18cqw;
    max-width: 4rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: rgb(0 0 0 / 0.6);
    font-size: min(9cqw, 2rem);
  }
}
</style>
