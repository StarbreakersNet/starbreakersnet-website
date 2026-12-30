<script lang="ts" setup>
import { IconChevronLeft, IconChevronRight, IconFlag } from "@tabler/icons-vue";
import { computed, onBeforeUnmount, onMounted } from "vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SModal from "@/components/c/sModal.vue";
import SText from "@/components/c/sText.vue";
import { useGalleryStore } from "@/stores/gallery";
import type { GalleryItem } from "@/types/GalleryItem";
import { getClipPlayerUrl } from "@/utils/clips";
import { CONTACT_EMAIL } from "@/utils/contact";
import { formatDate } from "@/utils/dateFormat";
import { formatUserTag } from "@/utils/userTag";

// Un média de la galerie en grand, avec ses voisins
const {
  show = false,
  item = undefined,
  hasPrevious = false,
  hasNext = false,
} = defineProps<{
  show?: boolean;
  /** Reste donné après la fermeture, le temps que la fenêtre disparaisse */
  item?: GalleryItem;
  hasPrevious?: boolean;
  hasNext?: boolean;
}>();

const emit = defineEmits<{
  closed: [];
  /** -1 pour le précédent, 1 pour le suivant */
  moved: [step: number];
}>();

const gallery = useGalleryStore();

const detail = computed(() => {
  if (!item) {
    return "";
  }

  const { author, game, reviewedAt } = item;

  return [`Par ${author.username}${formatUserTag(author.tag)}`, game, formatDate(reviewedAt!)]
    .filter(Boolean)
    .join(", ");
});

const reportLink = computed(() => {
  const subject = encodeURIComponent("Signaler un média de la galerie");
  const body = encodeURIComponent(`${window.location.origin}/galerie?media=${item?.id}\n\n`);

  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
});

function handleKeydown({ key }: KeyboardEvent) {
  if (show && key === "ArrowLeft" && hasPrevious) {
    emit("moved", -1);
  } else if (show && key === "ArrowRight" && hasNext) {
    emit("moved", 1);
  }
}

onMounted(() => window.addEventListener("keydown", handleKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", handleKeydown));
</script>

<template>
  <s-modal :auto-focus="false" :show="show" @update:show="emit('closed')">
    <s-card
      v-if="item"
      :bordered="false"
      :title="item.title"
      class="gallery-viewer"
      closable
      size="small"
      @close="emit('closed')">
      <s-flex :size="16" vertical>
        <img
          v-if="item.capture"
          :key="item.id"
          :alt="item.title"
          :height="item.capture.height"
          :src="gallery.getCaptureUrl(item.capture)"
          :width="item.capture.width"
          class="picture" />
        <iframe
          v-else-if="item.clip"
          :key="item.id"
          :src="getClipPlayerUrl(item.clip)"
          :title="item.title"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
          class="player" />
        <s-flex justify="space-between" wrap>
          <s-text depth="3">{{ detail }}</s-text>
          <s-flex :size="8">
            <s-button :href="reportLink" quaternary size="small">
              <template #icon>
                <icon-flag />
              </template>
              Signaler
            </s-button>
            <s-button
              :disabled="!hasPrevious"
              secondary
              size="small"
              tooltip="Précédent"
              @click="emit('moved', -1)">
              <template #icon>
                <icon-chevron-left />
              </template>
            </s-button>
            <s-button
              :disabled="!hasNext"
              secondary
              size="small"
              tooltip="Suivant"
              @click="emit('moved', 1)">
              <template #icon>
                <icon-chevron-right />
              </template>
            </s-button>
          </s-flex>
        </s-flex>
      </s-flex>
    </s-card>
  </s-modal>
</template>

<style lang="scss" scoped>
.gallery-viewer {
  // Assez étroite pour que l'image, en 16/9, tienne en hauteur avec le titre et les boutons
  width: min(100vw - 1.5rem, 90rem, (100svh - 13rem) * 16 / 9);
  min-width: min(100vw - 1.5rem, 30rem);

  .picture,
  .player {
    width: 100%;
    border: none;
    border-radius: 1rem;
  }

  .picture {
    height: auto;
    max-height: calc(100svh - 13rem);
    object-fit: contain;
  }

  .player {
    aspect-ratio: 16 / 9;
  }
}
</style>
