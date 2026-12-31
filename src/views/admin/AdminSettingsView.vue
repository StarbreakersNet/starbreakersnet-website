<script lang="ts" setup>
import _ from "lodash";
import type { FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef, watch } from "vue";
import AdminPage from "@/components/AdminPage.vue";
import CardSkeleton from "@/components/CardSkeleton.vue";
import FormActions from "@/components/FormActions.vue";
import SAlert from "@/components/c/sAlert.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import SText from "@/components/c/sText.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useLoader } from "@/composables/useLoader";
import { useUnsavedChanges } from "@/composables/useUnsavedChanges";
import type { SiteSettings } from "@/models/SiteSettings";
import { useSiteSettingsStore } from "@/stores/siteSettings";
import type { SFormInst } from "@/types/components/c/sForm";
import {
  isDiscordServerId,
  isPlaylistId,
  MAINTENANCE_MESSAGE_MAX,
  readPlaylistId,
} from "@/utils/siteSettingsDraft";
import { normalizeUrl } from "@/utils/url";

const siteSettings = useSiteSettingsStore();
const confirm = useConfirm();

const formRef = useTemplateRef<SFormInst>("formRef");

const loading = useLoader();
const saving = useLoader();

const draft = ref<SiteSettings>({ ...siteSettings.settings });

const hasChanges = computed(() => !_.isEqual(draft.value, siteSettings.settings));

const rules: FormRules = {
  discordInvite: {
    required: true,
    trigger: "blur",
    validator: (_rule, value: string) =>
      normalizeUrl(value) !== null || new Error("Une adresse en http ou https est requise"),
  },
  discordServerId: {
    required: true,
    trigger: "blur",
    validator: (_rule, value: string) =>
      isDiscordServerId(value.trim()) || new Error("Un identifiant de 17 à 20 chiffres est requis"),
  },
  youtubePlaylistId: {
    required: true,
    trigger: "blur",
    validator: (_rule, value: string) =>
      isPlaylistId(readPlaylistId(value)) || new Error("Le lien d'une playlist YouTube est requis"),
  },
};

function resetDraft() {
  draft.value = { ...siteSettings.settings };
}

function handleCancel() {
  resetDraft();
  formRef.value?.restoreValidation();
}

async function load() {
  await siteSettings.load();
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

function confirmMaintenance() {
  return confirm({
    title: "Fermer le site aux visiteurs ?",
    content:
      "Ils ne verront plus que la page de maintenance, jusqu'à ce que vous la désactiviez ici. Vous continuerez à voir le site.",
    action: "Fermer le site",
    danger: true,
  });
}

async function canSave() {
  const isClosing = draft.value.maintenance && !siteSettings.settings.maintenance;

  return (await isFormValid()) && (!isClosing || (await confirmMaintenance()));
}

async function handleSubmit() {
  if (!saving.loading && (await canSave())) {
    const saved = await saving.run(() => siteSettings.save(draft.value));

    if (saved) {
      resetDraft();
    }
  }
}

// Réglages arrivés en retard : le brouillon partirait sinon des valeurs par défaut
watch(() => siteSettings.settings, resetDraft);

useUnsavedChanges(() => hasChanges.value);

onMounted(async () => {
  await loading.run(load);
});
</script>

<template>
  <admin-page
    detail="Ouvrir ou fermer le site, et changer ses liens."
    sticky
    title="Réglages du site">
    <template v-if="!siteSettings.failed" #actions>
      <form-actions
        :changed="hasChanges"
        :saving="saving.loading"
        @canceled="handleCancel()"
        @saved="handleSubmit()" />
    </template>
    <template #default>
      <s-flex v-if="loading.loading" :size="20" class="column" vertical>
        <card-skeleton />
        <card-skeleton :fields="3" />
      </s-flex>
      <s-alert v-else-if="siteSettings.failed" type="error">
        <template #default>
          Impossible de lire les réglages. Rechargez la page pour réessayer.
        </template>
      </s-alert>
      <s-form
        v-else
        ref="formRef"
        :model="draft"
        :rules="rules"
        class="column fields"
        @submit="handleSubmit()">
        <s-card size="small" title="Maintenance">
          <s-form-item label="Fermer le site aux visiteurs">
            <s-flex :size="6" align="start" vertical>
              <s-switch v-model:value="draft.maintenance" />
              <s-text class="hint" depth="3">
                Les membres qui ont le droit "Réglages du site" le voient toujours, une fois
                connectés.
              </s-text>
            </s-flex>
          </s-form-item>
          <s-form-item label="Message (facultatif)" path="maintenanceMessage">
            <s-input
              v-model:value="draft.maintenanceMessage"
              :autosize="{ minRows: 2, maxRows: 6 }"
              :maxlength="MAINTENANCE_MESSAGE_MAX"
              placeholder="On bricole un peu, le site revient très vite."
              show-count
              type="textarea" />
          </s-form-item>
        </s-card>
        <s-card size="small" title="Discord">
          <s-form-item label="Lien d'invitation" path="discordInvite">
            <s-flex :size="6" class="full" vertical>
              <s-input v-model:value="draft.discordInvite" placeholder="https://discord.gg/…" />
              <s-text class="hint" depth="3">
                Le bouton principal de la diapo Starbreakers y mène.
              </s-text>
            </s-flex>
          </s-form-item>
          <s-form-item label="Identifiant du serveur" path="discordServerId">
            <s-flex :size="6" class="full" vertical>
              <s-input v-model:value="draft.discordServerId" placeholder="" />
              <s-text class="hint" depth="3">
                Pour la page Discord. Dans Discord : paramètres du serveur, Widget, avec le widget
                activé.
              </s-text>
            </s-flex>
          </s-form-item>
        </s-card>
        <s-card size="small" title="Le Zap">
          <s-form-item label="Playlist YouTube" path="youtubePlaylistId">
            <s-flex :size="6" class="full" vertical>
              <s-input
                v-model:value="draft.youtubePlaylistId"
                placeholder="https://www.youtube.com/playlist?list=…" />
              <s-text class="hint" depth="3">
                Collez le lien de la playlist, publique ou non répertoriée.
              </s-text>
            </s-flex>
          </s-form-item>
        </s-card>
      </s-form>
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
.column {
  max-width: 42rem;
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
  font-size: 0.8125rem;
}
</style>
