<script lang="ts" setup>
import { IconPlus } from "@tabler/icons-vue";
import { useRouter } from "vue-router";
import AdminList from "@/components/AdminList.vue";
import AdminListItem from "@/components/AdminListItem.vue";
import SlideThumbnail from "@/components/SlideThumbnail.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SP from "@/components/c/sP.vue";
import { useLoader } from "@/composables/useLoader";
import { useAdminSlidesStore } from "@/stores/adminSlides";
import type { SlideLayout } from "@/types/SlideLayout";

const LAYOUT_LABELS: Record<SlideLayout, string> = {
  banner: "Texte en bandeau",
  left: "Texte à gauche",
  right: "Texte à droite",
  center: "Texte centré",
};

const router = useRouter();
const adminSlides = useAdminSlidesStore();

const loading = useLoader();
const saving = useLoader();

function load() {
  return loading.run(adminSlides.load);
}

function createSlide() {
  router.push({ name: "admin-slide-new" });
}

function editSlide(slideId: string) {
  router.push({ name: "admin-slide", params: { slideId } });
}

load();
</script>

<template>
  <section class="admin-slides-view">
    <s-flex :size="[24, 12]" class="head" justify="space-between" wrap>
      <s-p class="intro" depth="3">
        Les diapos de l'accueil, dans l'ordre où elles défilent. Une diapo masquée n'est visible
        qu'ici.
      </s-p>
      <s-button type="primary" @click="createSlide()">
        <template #icon>
          <icon-plus />
        </template>
        Ajouter une diapo
      </s-button>
    </s-flex>
    <admin-list
      :empty="!adminSlides.slides.length"
      :failed="adminSlides.failed"
      :loading="loading.loading"
      empty-text="Aucune diapo pour l'instant."
      @retried="load()">
      <admin-list-item
        v-for="(slide, index) in adminSlides.slides"
        :key="slide.id"
        :busy="saving.loading"
        :detail="LAYOUT_LABELS[slide.layout]"
        :first="index === 0"
        :last="index === adminSlides.slides.length - 1"
        :published="slide.published"
        :removable="!slide.brand"
        :title="slide.title"
        @edited="editSlide(slide.id)"
        @moved="saving.run(() => adminSlides.move(index, $event))"
        @published-changed="saving.run(() => adminSlides.setPublished(slide, $event))"
        @removed="saving.run(() => adminSlides.remove(slide))">
        <template #thumbnail>
          <slide-thumbnail :slide="slide" />
        </template>
      </admin-list-item>
    </admin-list>
  </section>
</template>

<style lang="scss" scoped>
.admin-slides-view {
  .head {
    margin-bottom: 1.25rem;
  }

  .intro {
    flex: 1 1 20rem;
    margin: 0;
  }
}
</style>
