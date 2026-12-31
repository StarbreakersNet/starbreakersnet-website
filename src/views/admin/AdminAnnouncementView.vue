<script lang="ts" setup>
import _ from "lodash";
import type { FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import AdminEditor from "@/components/AdminEditor.vue";
import AdminPage from "@/components/AdminPage.vue";
import AnnouncementBanner from "@/components/AnnouncementBanner.vue";
import AnnouncementStateTag from "@/components/AnnouncementStateTag.vue";
import FormActions from "@/components/FormActions.vue";
import HomePreview from "@/components/HomePreview.vue";
import HomeSlide from "@/components/HomeSlide.vue";
import SAlert from "@/components/c/sAlert.vue";
import SCard from "@/components/c/sCard.vue";
import SDatePicker from "@/components/c/sDatePicker.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useLoader } from "@/composables/useLoader";
import { useUnsavedChanges } from "@/composables/useUnsavedChanges";
import { useAdminAnnouncementsStore } from "@/stores/adminAnnouncements";
import { useCatalogStore } from "@/stores/catalog";
import type { AnnouncementDraft } from "@/types/AnnouncementDraft";
import type { SFormInst } from "@/types/components/c/sForm";
import {
  ANNOUNCEMENT_LINK_LABEL_MAX,
  ANNOUNCEMENT_TEXT_MAX,
  createAnnouncementDraft,
  toAnnouncementRow,
} from "@/utils/announcementDraft";
import { toAnnouncement } from "@/utils/announcementRow";
import { getAnnouncementState } from "@/utils/announcementState";
import { normalizeUrl } from "@/utils/url";

const { announcementId = "" } = defineProps<{
  /** Absent pour une nouvelle annonce */
  announcementId?: string;
}>();

const TONE_OPTIONS = [
  { value: false, label: "Info" },
  { value: true, label: "Important" },
];

const DATE_FORMAT = "d MMMM yyyy, HH:mm";

const router = useRouter();
const adminAnnouncements = useAdminAnnouncementsStore();
const catalog = useCatalogStore();
const now = useCurrentTime();

const formRef = useTemplateRef<SFormInst>("formRef");

const loading = useLoader();
const saving = useLoader();

const announcement = computed(() =>
  adminAnnouncements.announcements.find(({ id }) => id === announcementId)
);
const isMissing = computed(() => !!announcementId && !announcement.value && !loading.loading);

const draft = ref<AnnouncementDraft>(createAnnouncementDraft());
const savedDraft = ref<AnnouncementDraft>({ ...draft.value });
const side = ref<"form" | "preview">("form");

const hasChanges = computed(() => !_.isEqual(draft.value, savedDraft.value));

const preview = computed(() => {
  const content = toAnnouncement({ id: "draft", ...toAnnouncementRow(draft.value) });

  return { ...content, text: content.text || "Votre annonce" };
});

const rules: FormRules = {
  text: { required: true, whitespace: true, trigger: ["input", "blur"], message: "Requis" },
  link: {
    trigger: "blur",
    validator: (_rule, value: string) =>
      !value.trim() ||
      normalizeUrl(value) !== null ||
      new Error("Une adresse en http ou https est requise"),
  },
  linkLabel: {
    trigger: ["input", "blur"],
    validator: (_rule, value: string) =>
      !draft.value.link.trim() || !!value.trim() || new Error("Requis avec un lien"),
  },
  endsAt: {
    trigger: ["change", "blur"],
    validator: (_rule, value: number | null) =>
      value === null || value > draft.value.startsAt || new Error("La fin doit suivre le début"),
  },
};

function resetDraft() {
  draft.value = createAnnouncementDraft(announcement.value);
  savedDraft.value = { ...draft.value };
}

function handleCancel() {
  resetDraft();
  formRef.value?.restoreValidation();
}

async function load() {
  if (announcementId && !announcement.value) {
    await adminAnnouncements.load();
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
    const saved = await saving.run(() => adminAnnouncements.save(draft.value, announcement.value));

    if (saved && announcementId) {
      resetDraft();
    } else if (saved) {
      savedDraft.value = { ...draft.value };
      await router.replace({ name: "admin-announcement", params: { announcementId: saved.id } });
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
    :loading="loading.loading"
    :title="announcementId ? 'Annonce' : 'Nouvelle annonce'"
    sticky>
    <template v-if="announcement" #extra>
      <announcement-state-tag :state="getAnnouncementState(announcement, now)" />
    </template>
    <template v-if="!isMissing" #actions>
      <form-actions
        :changed="hasChanges"
        :saving="saving.loading"
        @canceled="handleCancel()"
        @saved="handleSubmit()" />
    </template>
    <template #default>
      <s-alert v-if="isMissing" type="warning">
        <template #default>Cette annonce n'existe pas, ou plus.</template>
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
              <s-form-item label="Texte" path="text">
                <s-input
                  v-model:value="draft.text"
                  :autosize="{ minRows: 2, maxRows: 4 }"
                  :maxlength="ANNOUNCEMENT_TEXT_MAX"
                  placeholder=""
                  show-count
                  type="textarea" />
              </s-form-item>
              <s-form-item label="Ton" path="important">
                <s-radio-group v-model:value="draft.important">
                  <s-radio-button
                    v-for="{ value, label } in TONE_OPTIONS"
                    :key="label"
                    :value="value">
                    {{ label }}
                  </s-radio-button>
                </s-radio-group>
              </s-form-item>
              <s-form-item label="Lien (facultatif)" path="link">
                <s-input v-model:value="draft.link" placeholder="https://…" />
              </s-form-item>
              <s-form-item v-if="draft.link.trim()" label="Texte du lien" path="linkLabel">
                <s-input
                  v-model:value="draft.linkLabel"
                  :maxlength="ANNOUNCEMENT_LINK_LABEL_MAX"
                  placeholder="En savoir plus" />
              </s-form-item>
            </s-card>
            <s-card size="small" title="Diffusion">
              <s-form-item label="Début" path="startsAt">
                <s-date-picker
                  v-model:value="draft.startsAt"
                  :actions="['now', 'confirm']"
                  :format="DATE_FORMAT"
                  class="full"
                  type="datetime" />
              </s-form-item>
              <s-form-item label="Fin (facultative)" path="endsAt">
                <s-date-picker
                  v-model:value="draft.endsAt"
                  :format="DATE_FORMAT"
                  class="full"
                  clearable
                  placeholder="Sans fin"
                  type="datetime" />
              </s-form-item>
              <s-form-item :show-feedback="false" label="En ligne entre ces dates">
                <s-switch v-model:value="draft.published" />
              </s-form-item>
            </s-card>
          </s-form>
        </template>
        <template #preview>
          <home-preview>
            <home-slide v-if="catalog.slides[0]" :slide="catalog.slides[0]" />
            <announcement-banner :announcement="preview" />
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
</style>
