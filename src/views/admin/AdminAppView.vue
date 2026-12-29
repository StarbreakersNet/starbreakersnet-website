<script lang="ts" setup>
import _ from "lodash";
import type { FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef, watch } from "vue";
import { useRouter } from "vue-router";
import AdminEditor from "@/components/AdminEditor.vue";
import AdminPage from "@/components/AdminPage.vue";
import FormActions from "@/components/FormActions.vue";
import AppIconField from "@/components/AppIconField.vue";
import AppSlide from "@/components/AppSlide.vue";
import AppTile from "@/components/AppTile.vue";
import HomePreview from "@/components/HomePreview.vue";
import SAlert from "@/components/c/sAlert.vue";
import SCard from "@/components/c/sCard.vue";
import SColorPicker from "@/components/c/sColorPicker.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SFormItemGi from "@/components/c/sFormItemGi.vue";
import SGrid from "@/components/c/sGrid.vue";
import SInput from "@/components/c/sInput.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSelect from "@/components/c/sSelect.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import { useLoader } from "@/composables/useLoader";
import { useUnsavedChanges } from "@/composables/useUnsavedChanges";
import { APP_PAGES, APPS_WITH_FILE } from "@/models/AppPage";
import { useAdminAppsStore } from "@/stores/adminApps";
import { useUserStore } from "@/stores/user";
import type { AppDraft } from "@/types/AppDraft";
import type { SFormInst } from "@/types/components/c/sForm";
import {
  APP_ACTION_LABEL_MAX,
  APP_DESCRIPTION_MAX,
  APP_NAME_MAX,
  createAppDraft,
  toDraftApp,
} from "@/utils/appDraft";
import { getTileHighlight } from "@/utils/slideColors";
import { normalizeUrl } from "@/utils/url";

const { appId = "" } = defineProps<{
  /** Absent pour une nouvelle app */
  appId?: string;
}>();

const router = useRouter();
const adminApps = useAdminAppsStore();
const user = useUserStore();

const formRef = useTemplateRef<SFormInst>("formRef");
const iconItemRef = useTemplateRef<InstanceType<typeof SFormItem>>("iconItemRef");

const loading = useLoader();
const saving = useLoader();

const app = computed(() => adminApps.apps.find(({ id }) => id === appId));
const isMissing = computed(() => !!appId && !app.value && !loading.loading);
const hasFile = APPS_WITH_FILE.includes(appId);

const draft = ref<AppDraft>(createAppDraft());
const savedDraft = ref<AppDraft>(createAppDraft());
const side = ref<"form" | "preview">("form");

const hasChanges = computed(() => !_.isEqual(draft.value, savedDraft.value));

const preview = computed(() => toDraftApp(draft.value, app.value));

// Le menu tel qu'il sera, avec cette app à sa place même si elle est masquée
const previewApps = computed(() => {
  const others = adminApps.apps.filter(({ published, id }) => published || id === appId);

  return app.value
    ? others.map(item => (item.id === appId ? preview.value : item))
    : [...others, preview.value];
});

const rules: FormRules = {
  name: { required: true, whitespace: true, trigger: ["input", "blur"], message: "Requis" },
  actionLabel: { required: true, whitespace: true, trigger: ["input", "blur"], message: "Requis" },
  routeName: { required: true, trigger: "change", message: "Choisissez une page" },
  externalLink: {
    required: true,
    trigger: "blur",
    validator: (_rule, value: string) =>
      normalizeUrl(value) !== null || new Error("Une adresse en http ou https est requise"),
  },
  icon: {
    trigger: "change",
    validator: (_rule, value: string | null) =>
      hasFile || !!value || new Error("Une icône est requise"),
  },
};

function resetDraft() {
  draft.value = createAppDraft(app.value);
  savedDraft.value = createAppDraft(app.value);
}

function handleCancel() {
  resetDraft();
  formRef.value?.restoreValidation();
}

// Le reflet suit la couleur tant qu'il n'a pas été choisi à la main
function handleColorChange(color: string) {
  const isFollowing = draft.value.highlight === getTileHighlight(draft.value.color);

  draft.value.color = color.toLowerCase();
  if (isFollowing) {
    draft.value.highlight = getTileHighlight(draft.value.color);
  }
}

async function load() {
  await adminApps.load();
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
    const saved = await saving.run(() => adminApps.save(draft.value, app.value));

    if (saved && appId) {
      resetDraft();
    } else if (saved) {
      savedDraft.value = draft.value;
      await router.replace({ name: "admin-app", params: { appId: saved.id } });
    }
  }
}

watch(
  () => draft.value.icon,
  () => iconItemRef.value?.restoreValidation()
);

useUnsavedChanges(() => hasChanges.value);

onMounted(async () => {
  await loading.run(load);
});
</script>

<template>
  <admin-page
    :title="appId ? (app?.name ?? 'App') : 'Nouvelle app'"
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
        <template #default>Cette app n'existe pas, ou plus.</template>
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
              <s-form-item label="Nom" path="name">
                <s-input v-model:value="draft.name" :maxlength="APP_NAME_MAX" placeholder="" />
              </s-form-item>
              <s-form-item label="Description" path="description">
                <s-input
                  v-model:value="draft.description"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  :maxlength="APP_DESCRIPTION_MAX"
                  placeholder=""
                  show-count
                  type="textarea" />
              </s-form-item>
              <s-form-item :show-feedback="false" label="En ligne">
                <s-switch v-model:value="draft.published" />
              </s-form-item>
            </s-card>
            <s-card size="small" title="Ouverture">
              <s-form-item label="L'app ouvre">
                <s-radio-group v-model:value="draft.target">
                  <s-radio-button value="link">Un lien</s-radio-button>
                  <s-radio-button value="page">Une page du site</s-radio-button>
                </s-radio-group>
              </s-form-item>
              <s-form-item
                v-if="draft.target === 'link'"
                key="link"
                label="Lien"
                path="externalLink">
                <s-input v-model:value="draft.externalLink" placeholder="https://…" />
              </s-form-item>
              <s-form-item v-else key="page" label="Page" path="routeName">
                <s-select v-model:value="draft.routeName" :options="APP_PAGES" placeholder="" />
              </s-form-item>
              <s-form-item label="Texte du bouton" path="actionLabel">
                <s-input
                  v-model:value="draft.actionLabel"
                  :maxlength="APP_ACTION_LABEL_MAX"
                  placeholder="Ouvrir Baskul" />
              </s-form-item>
            </s-card>
            <s-card size="small" title="Apparence">
              <s-form-item ref="iconItemRef" label="Icône" path="icon">
                <app-icon-field v-model="draft.icon" :has-file="hasFile" />
              </s-form-item>
              <s-grid :x-gap="16" cols="1 420:2">
                <s-form-item-gi label="Couleur" path="color">
                  <s-color-picker :value="draft.color" @update:value="handleColorChange($event)" />
                </s-form-item-gi>
                <s-form-item-gi label="Reflet, en haut à gauche" path="highlight">
                  <s-color-picker v-model:value="draft.highlight" />
                </s-form-item-gi>
              </s-grid>
            </s-card>
          </s-form>
        </template>
        <template #preview>
          <s-flex :size="24" align="center" vertical>
            <s-theme-provider :theme="user.settings.theme">
              <div class="tile" @click.capture.prevent.stop>
                <app-tile :app="preview" show-name />
              </div>
            </s-theme-provider>
            <home-preview :aimed-app="preview" :apps="previewApps" class="home">
              <app-slide :app="preview" />
            </home-preview>
          </s-flex>
        </template>
      </admin-editor>
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

// La place du nom, écrit sous la tuile
.tile {
  width: 12rem;
  padding-bottom: 2.5rem;
}

.home {
  width: 100%;
}

@media (max-width: variables.$sn-phone) {
  .tile {
    width: 4rem;
    padding: 0;
  }
}
</style>
