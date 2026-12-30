<script lang="ts" setup>
import { IconPhotoUp } from "@tabler/icons-vue";
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import GalleryTile from "@/components/GalleryTile.vue";
import GalleryViewer from "@/components/GalleryViewer.vue";
import PageContainer from "@/components/PageContainer.vue";
import SButton from "@/components/c/sButton.vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH1 from "@/components/c/sH1.vue";
import SP from "@/components/c/sP.vue";
import SSelect from "@/components/c/sSelect.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { useGalleryStore } from "@/stores/gallery";
import type { GalleryItem } from "@/types/GalleryItem";

const SKELETON_COUNT = 6;

const route = useRoute();
const router = useRouter();
const gallery = useGalleryStore();
const { query, update } = useListQuery({ jeu: "", media: "" });

const loading = useLoader();
const loadingMore = useLoader();

const opened = ref<GalleryItem>();

const isLoading = computed(() => loading.loading && !gallery.isLoaded);
const gameOptions = computed(() => [
  { value: "", label: "Tous les jeux" },
  ...gallery.games.map(game => ({ value: game, label: game })),
]);
const showViewer = computed(() => !!query.value.media && opened.value?.id === query.value.media);
const openedIndex = computed(() => gallery.items.findIndex(({ id }) => id === opened.value?.id));
const hasPrevious = computed(() => openedIndex.value > 0);
const hasNext = computed(
  () => openedIndex.value >= 0 && openedIndex.value < gallery.items.length - 1
);

async function load() {
  await loading.run(() => gallery.load(query.value.jeu));
}

async function loadMore() {
  await loadingMore.run(gallery.loadMore);
}

async function openMedia(id: string) {
  const found = id
    ? (gallery.items.find(item => item.id === id) ?? (await gallery.fetchOne(id)))
    : null;

  if (found && id === query.value.media) {
    opened.value = found;
  }
}

function openMyGallery() {
  router.push({ name: "my-gallery" });
}

function closeMedia() {
  router.replace({ query: { ...route.query, media: undefined } });
}

function moveMedia(step: number) {
  update({ media: gallery.items[openedIndex.value + step]!.id });
}

watch(() => query.value.jeu, load, { immediate: true });
watch(() => query.value.media, openMedia, { immediate: true });
</script>

<template>
  <page-container>
    <div class="gallery-view">
      <s-flex :size="24" align="end" class="head" justify="space-between" wrap>
        <s-flex :size="16" vertical>
          <s-h1 class="title">Galerie</s-h1>
          <s-p depth="3">Les captures et les clips des Starbreakers.</s-p>
        </s-flex>
        <s-flex :size="12" class="tools" wrap>
          <s-select
            v-if="gallery.games.length"
            :options="gameOptions"
            :value="query.jeu"
            class="games"
            @update:value="update({ jeu: $event })" />
          <s-button type="primary" @click="openMyGallery()">
            <template #icon>
              <icon-photo-up />
            </template>
            Envoyer un média
          </s-button>
        </s-flex>
      </s-flex>

      <div v-if="isLoading" class="grid">
        <div v-for="index in SKELETON_COUNT" :key="index">
          <s-skeleton class="image" />
          <s-skeleton text width="65%" />
          <s-skeleton text width="40%" />
        </div>
      </div>
      <s-empty v-else-if="!gallery.isLoaded" description="Impossible de charger la galerie.">
        <template #extra>
          <s-button secondary @click="load()">Réessayer</s-button>
        </template>
      </s-empty>
      <s-empty
        v-else-if="!gallery.items.length"
        description="Rien ici pour le moment. Repassez bientôt !" />
      <s-flex v-else :size="40" vertical>
        <div class="grid">
          <gallery-tile v-for="item in gallery.items" :key="item.id" :item="item" />
        </div>
        <s-flex v-if="gallery.hasMore" justify="center">
          <s-button :loading="loadingMore.loading" secondary @click="loadMore()">
            Afficher la suite
          </s-button>
        </s-flex>
      </s-flex>
    </div>
    <gallery-viewer
      :has-next="hasNext"
      :has-previous="hasPrevious"
      :item="opened"
      :show="showViewer"
      @closed="closeMedia()"
      @moved="moveMedia($event)" />
  </page-container>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.gallery-view {
  width: 100%;
  max-width: 80rem;
  margin-inline: auto;

  .head {
    padding: 1.5rem 0 3rem;
  }

  .title {
    font-size: clamp(2.375rem, 5vw, 4rem);
  }

  .games {
    width: 16rem;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(19rem, 100%), 1fr));
    gap: 2rem 1.5rem;
  }

  .image {
    height: auto;
    aspect-ratio: 16 / 9;
    margin-bottom: 0.75rem;
    border-radius: 1.25rem;
  }

  @media (max-width: variables.$sn-phone) {
    .head {
      padding: 1rem 0.5rem 2rem;
    }

    .tools,
    .games {
      width: 100%;
    }

    .grid {
      padding-inline: 0.5rem;
    }
  }
}
</style>
