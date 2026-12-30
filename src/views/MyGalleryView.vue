<script lang="ts" setup>
import { IconTrash } from "@tabler/icons-vue";
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import GalleryForm from "@/components/GalleryForm.vue";
import GalleryStatusTag from "@/components/GalleryStatusTag.vue";
import GalleryThumbnail from "@/components/GalleryThumbnail.vue";
import PageContainer from "@/components/PageContainer.vue";
import RecordSkeleton from "@/components/RecordSkeleton.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH1 from "@/components/c/sH1.vue";
import SP from "@/components/c/sP.vue";
import SText from "@/components/c/sText.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useLoader } from "@/composables/useLoader";
import { useMyGalleryStore } from "@/stores/myGallery";
import type { GalleryItem } from "@/types/GalleryItem";
import { formatDate } from "@/utils/dateFormat";

const SKELETON_COUNT = 3;

const router = useRouter();
const myGallery = useMyGalleryStore();
const confirm = useConfirm();

const loading = useLoader();
const removing = useLoader();

const isLoading = computed(() => loading.loading && !myGallery.items.length);

function describe({ game, createdAt }: GalleryItem) {
  return [`Envoyé le ${formatDate(createdAt)}`, game].filter(Boolean).join(", ");
}

async function removeItem(item: GalleryItem) {
  const confirmed = await confirm({
    title: "Supprimer cet envoi ?",
    content:
      item.status === "published"
        ? `"${item.title}" sera retiré de la galerie et supprimé définitivement.`
        : `"${item.title}" sera supprimé définitivement.`,
    action: "Supprimer",
    danger: true,
  });

  if (confirmed) {
    await removing.run(() => myGallery.remove(item));
  }
}

function openGallery() {
  router.push({ name: "gallery" });
}

async function load() {
  await loading.run(myGallery.load);
}

onMounted(load);
</script>

<template>
  <page-container>
    <div class="my-gallery-view">
      <s-flex :size="24" align="end" class="head" justify="space-between" wrap>
        <s-flex :size="16" vertical>
          <s-h1 class="title">Mes envois</s-h1>
          <s-p depth="3">Vos captures et vos clips. Rien n'est public avant d'être validé.</s-p>
        </s-flex>
        <s-button secondary @click="openGallery()">Voir la galerie</s-button>
      </s-flex>
      <div class="columns">
        <s-card title="Envoyer un média">
          <gallery-form />
        </s-card>
        <s-flex v-if="isLoading" :size="20" vertical>
          <record-skeleton
            v-for="index in SKELETON_COUNT"
            :key="index"
            :index="index"
            :media="{ width: '9rem', height: '5rem' }"
            detailed />
        </s-flex>
        <s-empty v-else-if="myGallery.failed" description="Impossible de charger vos envois.">
          <template #extra>
            <s-button secondary @click="load()">Réessayer</s-button>
          </template>
        </s-empty>
        <s-empty v-else-if="!myGallery.items.length" description="Aucun envoi pour le moment." />
        <s-flex v-else :size="20" vertical>
          <s-flex v-for="item in myGallery.items" :key="item.id" :size="16" :wrap="false">
            <gallery-thumbnail :item="item" class="thumbnail" />
            <div class="texts">
              <strong class="name">{{ item.title }}</strong>
              <s-text depth="3" tag="div">{{ describe(item) }}</s-text>
              <gallery-status-tag :status="item.status" class="status" />
              <s-text v-if="item.refusal" class="refusal" tag="div">{{ item.refusal }}</s-text>
            </div>
            <s-button
              :disabled="removing.loading"
              circle
              quaternary
              tooltip="Supprimer"
              @click="removeItem(item)">
              <template #icon>
                <icon-trash />
              </template>
            </s-button>
          </s-flex>
        </s-flex>
      </div>
    </div>
  </page-container>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.my-gallery-view {
  width: 100%;
  max-width: 72rem;
  margin-inline: auto;

  .head {
    padding: 1.5rem 0 3rem;
  }

  .title {
    font-size: clamp(2.375rem, 5vw, 4rem);
  }

  .columns {
    display: grid;
    grid-template-columns: minmax(0, 26rem) minmax(0, 1fr);
    gap: 3rem;
    align-items: start;
  }

  .thumbnail {
    flex: none;
    width: 9rem;
    border-radius: 0.75rem;
  }

  .texts {
    flex: 1;
    min-width: 0;
  }

  .name {
    overflow-wrap: anywhere;
  }

  .status {
    margin-top: 0.375rem;
  }

  .refusal {
    margin-top: 0.375rem;
    overflow-wrap: anywhere;
  }

  @media (max-width: variables.$sn-tablet) {
    .columns {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: variables.$sn-phone) {
    .head {
      padding: 1rem 0.5rem 2rem;
    }

    .thumbnail {
      width: 6rem;
    }
  }
}
</style>
