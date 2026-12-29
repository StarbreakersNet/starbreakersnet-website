<script lang="ts" setup>
import { IconArrowLeft } from "@tabler/icons-vue";
import _ from "lodash";
import type { FormItemRule, FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import HomePreview from "@/components/HomePreview.vue";
import HomeSlide from "@/components/HomeSlide.vue";
import MediaField from "@/components/MediaField.vue";
import SaveBar from "@/components/SaveBar.vue";
import SlideActionsField from "@/components/SlideActionsField.vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SColorPicker from "@/components/c/sColorPicker.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SH2 from "@/components/c/sH2.vue";
import SInput from "@/components/c/sInput.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useUnsavedChanges } from "@/composables/useUnsavedChanges";
import { SLIDE_FILE_MAX_SIZE, SLIDE_IMAGE_TYPES, SLIDE_VIDEO_TYPES } from "@/models/SlideFile";
import { useAdminSlidesStore } from "@/stores/adminSlides";
import type { SFormInst } from "@/types/components/c/sForm";
import type { MediaValue } from "@/types/MediaValue";
import type { SlideDraft } from "@/types/SlideDraft";
import {
  canHaveSubject,
  createSlideDraft,
  SLIDE_DESCRIPTION_MAX,
  SLIDE_TITLE_MAX,
  toDraftSlide,
} from "@/utils/slideDraft";

const { slideId = "" } = defineProps<{
  /** Absent pour une nouvelle diapo */
  slideId?: string;
}>();

const LAYOUT_OPTIONS = [
  { value: "left", label: "À gauche" },
  { value: "right", label: "À droite" },
  { value: "center", label: "Au centre" },
  { value: "banner", label: "En bandeau" },
];

const router = useRouter();
const adminSlides = useAdminSlidesStore();

const formRef = useTemplateRef<SFormInst>("formRef");

const loading = useLoader();
const saving = useLoader();

const slide = computed(() => adminSlides.slides.find(({ id }) => id === slideId));
const isMissing = computed(() => !!slideId && !slide.value && !loading.loading);

const draft = ref<SlideDraft>(createSlideDraft());
const savedDraft = ref<SlideDraft>(createSlideDraft());

const hasChanges = computed(() => !_.isEqual(draft.value, savedDraft.value));
const preview = computed(() => toDraftSlide(draft.value, slide.value));

const mediaRule: FormItemRule = {
  trigger: "blur",
  validator: (_rule, { src, file }: MediaValue) =>
    !src || !!file || /^(https:\/\/|\/)/.test(src) || new Error("Doit commencer par https://"),
};

const rules: FormRules = {
  title: { required: true, whitespace: true, trigger: ["input", "blur"], message: "Requis" },
  video: mediaRule,
  subject: mediaRule,
};

function resetDraft() {
  draft.value = createSlideDraft(slide.value);
  savedDraft.value = createSlideDraft(slide.value);
}

function handleCancel() {
  resetDraft();
  formRef.value?.restoreValidation();
}

async function load() {
  if (slideId && !slide.value) {
    await adminSlides.load();
  }
  resetDraft();
}

function openList() {
  router.push({ name: "admin-slides" });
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
  if (!saving.loading && (await isFormValid())) {
    const saved = await saving.run(() => adminSlides.save(draft.value, slide.value));

    if (saved && slideId) {
      resetDraft();
    } else if (saved) {
      savedDraft.value = draft.value;
      await router.replace({ name: "admin-slide", params: { slideId: saved.id } });
    }
  }
}

useUnsavedChanges(() => hasChanges.value);

onMounted(async () => {
  await loading.run(load);
});
</script>

<template>
  <section class="admin-slide-view">
    <s-flex :size="16" class="head">
      <s-button circle secondary size="small" tooltip="Toutes les diapos" @click="openList()">
        <template #icon>
          <icon-arrow-left />
        </template>
      </s-button>
      <s-h2 class="title">{{ slideId ? slide?.title : "Nouvelle diapo" }}</s-h2>
    </s-flex>
    <s-alert v-if="isMissing" type="warning">
      <template #default>Cette diapo n'existe pas, ou plus.</template>
    </s-alert>
    <div v-else-if="!loading.loading" class="columns">
      <s-form ref="formRef" :model="draft" :rules="rules" class="fields" @submit="handleSubmit()">
        <s-card title="Contenu">
          <s-form-item label="Titre" path="title">
            <s-input v-model:value="draft.title" :maxlength="SLIDE_TITLE_MAX" placeholder="" />
          </s-form-item>
          <s-form-item label="Description" path="description">
            <s-input
              v-model:value="draft.description"
              :autosize="{ minRows: 2, maxRows: 6 }"
              :maxlength="SLIDE_DESCRIPTION_MAX"
              placeholder=""
              show-count
              type="textarea" />
          </s-form-item>
          <s-form-item :show-feedback="false" label="En ligne">
            <s-switch v-model:value="draft.published" />
          </s-form-item>
        </s-card>
        <s-card v-if="!slide?.brand" title="Apparence">
          <s-form-item label="Place du texte" path="layout">
            <s-radio-group v-model:value="draft.layout">
              <s-radio-button
                v-for="{ value, label } in LAYOUT_OPTIONS"
                :key="value"
                :value="value">
                {{ label }}
              </s-radio-button>
            </s-radio-group>
          </s-form-item>
          <s-form-item label="Couleur" path="color">
            <s-flex :size="6" class="full" vertical>
              <s-color-picker v-model:value="draft.color" />
              <s-text class="hint" depth="3">
                Trop claire, elle est assombrie pour que le texte blanc reste lisible.
              </s-text>
            </s-flex>
          </s-form-item>
          <s-form-item label="Vidéo de fond (mp4 ou webm, 50 Mo au plus)" path="video">
            <media-field
              v-model="draft.video"
              :max-size="SLIDE_FILE_MAX_SIZE"
              :types="SLIDE_VIDEO_TYPES" />
          </s-form-item>
          <s-form-item
            v-if="canHaveSubject(draft.layout)"
            label="Image en face du texte (fond transparent de préférence)"
            path="subject">
            <media-field
              v-model="draft.subject"
              :max-size="SLIDE_FILE_MAX_SIZE"
              :types="SLIDE_IMAGE_TYPES" />
          </s-form-item>
        </s-card>
        <s-card title="Boutons">
          <slide-actions-field v-model="draft.actions" />
        </s-card>
      </s-form>
      <home-preview class="preview">
        <home-slide :slide="preview" />
      </home-preview>
    </div>
    <save-bar
      :saving="saving.loading"
      :show="hasChanges"
      @canceled="handleCancel()"
      @saved="handleSubmit()" />
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.admin-slide-view {
  // Le bas laisse la place à la barre d'enregistrement
  padding-bottom: 5rem;

  .head {
    margin-bottom: 1.25rem;
  }

  .title {
    margin: 0;
  }

  .columns {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
    gap: 2rem;
    align-items: start;
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .full {
    width: 100%;
  }

  .hint {
    font-size: 0.9375rem;
  }

  .preview {
    position: sticky;
    top: 6.5rem;
  }

  @media (max-width: variables.$sn-tablet) {
    .columns {
      grid-template-columns: minmax(0, 1fr);
    }

    .preview {
      position: static;
      order: -1;
    }
  }
}
</style>
