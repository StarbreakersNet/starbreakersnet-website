<script lang="ts" setup>
import { IconCheck, IconTrash, IconX } from "@tabler/icons-vue";
import _ from "lodash";
import type { FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import AdminLogTimeline from "@/components/AdminLogTimeline.vue";
import AdminPage from "@/components/AdminPage.vue";
import CardSkeleton from "@/components/CardSkeleton.vue";
import FormActions from "@/components/FormActions.vue";
import GalleryMedia from "@/components/GalleryMedia.vue";
import GalleryStatusTag from "@/components/GalleryStatusTag.vue";
import RefusalModal from "@/components/RefusalModal.vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useUnsavedChanges } from "@/composables/useUnsavedChanges";
import { useAdminGalleryStore } from "@/stores/adminGallery";
import { useUserStore } from "@/stores/user";
import type { SFormInst } from "@/types/components/c/sForm";
import type { GalleryItem } from "@/types/GalleryItem";
import { formatDateTime } from "@/utils/dateFormat";
import { GALLERY_GAME_MAX, GALLERY_TITLE_MAX } from "@/utils/galleryRow";
import { formatUserTag } from "@/utils/userTag";

const { itemId } = defineProps<{
  itemId: string;
}>();

const router = useRouter();
const adminGallery = useAdminGalleryStore();
const user = useUserStore();

const formRef = useTemplateRef<SFormInst>("formRef");

const loading = useLoader();
const saving = useLoader();
const refusing = useLoader();

const item = ref<GalleryItem | null>(null);
const draft = ref({ title: "", game: "" });
const showRefusal = ref(false);

const isMissing = computed(() => !item.value && !loading.loading);
const isPublished = computed(() => item.value?.status === "published");
const texts = computed(() => ({
  title: draft.value.title.trim(),
  game: draft.value.game.trim(),
}));
const hasChanges = computed(
  () => !!item.value && !_.isEqual(texts.value, { title: item.value.title, game: item.value.game })
);

const detail = computed(() => {
  if (!item.value) {
    return "";
  }

  const { author, createdAt } = item.value;

  return `Envoyé par ${author.username}${formatUserTag(author.tag)}, ${formatDateTime(createdAt)}`;
});

const rules: FormRules = {
  title: { required: true, whitespace: true, trigger: ["input", "blur"], message: "Requis" },
};

function resetDraft() {
  draft.value = { title: item.value?.title ?? "", game: item.value?.game ?? "" };
}

function handleCancel() {
  resetDraft();
  formRef.value?.restoreValidation();
}

async function load() {
  item.value = await adminGallery.fetchOne(itemId);
  resetDraft();
}

async function isFormValid() {
  try {
    await formRef.value?.validate();
    return true;
  } catch {
    return false;
  }
}

async function handleSubmit() {
  if (hasChanges.value && !saving.loading && (await isFormValid())) {
    if (await saving.run(() => adminGallery.save(item.value!, texts.value))) {
      item.value = { ...item.value!, ...texts.value };
    }
  }
}

/** Après une décision, l'envoi suivant de la file, ou la liste s'il n'en reste pas */
async function openNext() {
  const nextId = isPublished.value ? null : await adminGallery.fetchNextId();

  resetDraft();
  await router.replace(
    nextId
      ? { name: "admin-gallery-item", params: { itemId: nextId } }
      : { name: "admin-gallery", query: isPublished.value ? { view: "published" } : {} }
  );
}

async function publish() {
  if (!saving.loading && (await isFormValid())) {
    if (await saving.run(() => adminGallery.publish(item.value!, texts.value))) {
      await openNext();
    }
  }
}

async function refuse(refusal: string) {
  if (await refusing.run(() => adminGallery.refuse(item.value!, refusal))) {
    showRefusal.value = false;
    await openNext();
  }
}

async function removeItem() {
  if (await saving.run(() => adminGallery.remove(item.value!))) {
    await router.replace({ name: "admin-gallery", query: { view: "refused" } });
  }
}

useUnsavedChanges(() => hasChanges.value);

onMounted(() => loading.run(load));
</script>

<template>
  <admin-page :detail="detail" :loading="loading.loading" :title="item?.title ?? 'Média'" sticky>
    <template v-if="item" #extra>
      <gallery-status-tag :status="item.status" />
    </template>
    <template v-if="item" #actions>
      <s-button
        v-if="item.status === 'refused'"
        :loading="saving.loading"
        secondary
        @click="removeItem()">
        <template #icon>
          <icon-trash />
        </template>
        Supprimer
      </s-button>
      <s-button v-else secondary @click="showRefusal = true">
        <template #icon>
          <icon-x />
        </template>
        {{ isPublished ? "Retirer" : "Refuser" }}
      </s-button>
      <s-button
        v-if="item.status === 'pending'"
        :loading="saving.loading"
        type="primary"
        @click="publish()">
        <template #icon>
          <icon-check />
        </template>
        Publier
      </s-button>
      <form-actions
        v-if="isPublished"
        :changed="hasChanges"
        :saving="saving.loading"
        @canceled="handleCancel()"
        @saved="handleSubmit()" />
    </template>
    <template #default>
      <s-alert v-if="isMissing" type="warning">
        <template #default>Ce média n'existe pas, ou plus.</template>
      </s-alert>
      <div v-else class="columns">
        <s-skeleton v-if="!item" class="screen" />
        <s-alert v-else-if="item.status === 'refused'" title="Motif du refus" type="info">
          <template #default>{{ item.refusal }}</template>
        </s-alert>
        <gallery-media v-else :item="item" />
        <s-flex :size="16" vertical>
          <card-skeleton v-if="!item" :fields="2" />
          <s-card v-else size="small" title="Présentation">
            <s-form
              ref="formRef"
              :disabled="item.status === 'refused'"
              :model="draft"
              :rules="rules"
              @submit="isPublished ? handleSubmit() : publish()">
              <s-form-item label="Titre" path="title">
                <s-input
                  v-model:value="draft.title"
                  :maxlength="GALLERY_TITLE_MAX"
                  placeholder="" />
              </s-form-item>
              <s-form-item label="Jeu (facultatif)" path="game">
                <s-input v-model:value="draft.game" :maxlength="GALLERY_GAME_MAX" placeholder="" />
              </s-form-item>
            </s-form>
            <s-text class="hint" depth="3">
              Le même nom de jeu partout regroupe les médias dans le filtre de la galerie.
            </s-text>
          </s-card>
          <s-card v-if="user.can('log')" size="small" title="Historique">
            <admin-log-timeline :query="{ target: itemId }" />
          </s-card>
        </s-flex>
      </div>
      <refusal-modal
        v-model:show="showRefusal"
        :action="isPublished ? 'Retirer' : 'Refuser'"
        :loading="refusing.loading"
        :title="isPublished ? 'Retirer ce média de la galerie ?' : 'Refuser cet envoi ?'"
        @confirmed="refuse($event)" />
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20rem;
  gap: 1rem;
  align-items: start;

  @media (max-width: variables.$sn-tablet) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.screen {
  height: auto;
  aspect-ratio: 16 / 9;
}

.hint {
  font-size: 0.8125rem;
}
</style>
