<script lang="ts" setup>
import _ from "lodash";
import type { FormItemRule, FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import AdminEditor from "@/components/AdminEditor.vue";
import AdminPage from "@/components/AdminPage.vue";
import FormActions from "@/components/FormActions.vue";
import HomePreview from "@/components/HomePreview.vue";
import HomeSlide from "@/components/HomeSlide.vue";
import MediaField from "@/components/MediaField.vue";
import SlideActionsField from "@/components/SlideActionsField.vue";
import SAlert from "@/components/c/sAlert.vue";
import SCard from "@/components/c/sCard.vue";
import SColorPicker from "@/components/c/sColorPicker.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useUnsavedChanges } from "@/composables/useUnsavedChanges";
import { SLIDE_FILE_MAX_SIZE, SLIDE_IMAGE_TYPES, SLIDE_VIDEO_TYPES } from "@/models/SlideFile";
import { useAdminSlidesStore } from "@/stores/adminSlides";
import { useSiteSettingsStore } from "@/stores/siteSettings";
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
import { withInvite } from "@/utils/slideInvite";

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
const siteSettings = useSiteSettingsStore();

const formRef = useTemplateRef<SFormInst>("formRef");

const loading = useLoader();
const saving = useLoader();

const slide = computed(() => {
  const found = adminSlides.slides.find(({ id }) => id === slideId);

  return found && withInvite(found, siteSettings.settings.discordInvite);
});
const isMissing = computed(() => !!slideId && !slide.value && !loading.loading);

const draft = ref<SlideDraft>(createSlideDraft());
const savedDraft = ref<SlideDraft>(createSlideDraft());
const side = ref<"form" | "preview">("form");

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
  // Pour une nouvelle diapo aussi : elle se range après les autres
  if (!slide.value) {
    await adminSlides.load();
  }
  resetDraft();
}

async function isFormValid() {
  try {
    await formRef.value?.validate();
    return true;
  } catch {
    side.value = "form";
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
  <admin-page
    :title="slideId ? (slide?.title ?? 'Diapo') : 'Nouvelle diapo'"
    :loading="loading.loading"
    sticky>
    <template v-if="!isMissing" #actions>
      <form-actions
        :changed="hasChanges"
        :saving="saving.loading"
        @canceled="handleCancel()"
        @saved="handleSubmit()" />
    </template>
    <template #default>
      <s-alert v-if="isMissing" type="warning">
        <template #default>Cette diapo n'existe pas, ou plus.</template>
      </s-alert>
      <admin-editor v-else v-model:side="side" :loading="loading.loading">
        <template #form>
          <s-form
            ref="formRef"
            :model="draft"
            :rules="rules"
            class="fields"
            @submit="handleSubmit()">
            <s-card size="small" title="Contenu">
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
            <s-card v-if="!slide?.brand" size="small" title="Apparence">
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
            <s-card size="small" title="Boutons">
              <slide-actions-field
                v-model="draft.actions"
                :invite-link="slide?.brand ? siteSettings.settings.discordInvite : ''" />
            </s-card>
          </s-form>
        </template>
        <template #preview>
          <home-preview>
            <home-slide :slide="preview" />
          </home-preview>
        </template>
      </admin-editor>
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
.fields {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.full {
  width: 100%;
}

.hint {
  font-size: 0.8125rem;
}
</style>
