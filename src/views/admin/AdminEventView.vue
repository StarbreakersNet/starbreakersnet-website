<script lang="ts" setup>
import { IconTournament } from "@tabler/icons-vue";
import _ from "lodash";
import type { FormItemRule, FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import AdminEditor from "@/components/AdminEditor.vue";
import AdminEventMembers from "@/components/AdminEventMembers.vue";
import AdminPage from "@/components/AdminPage.vue";
import EventSheet from "@/components/EventSheet.vue";
import EventStateTag from "@/components/EventStateTag.vue";
import FormActions from "@/components/FormActions.vue";
import MediaField from "@/components/MediaField.vue";
import PageBackdrop from "@/components/PageBackdrop.vue";
import PageContainer from "@/components/PageContainer.vue";
import ScreenPreview from "@/components/ScreenPreview.vue";
import TournamentFields from "@/components/TournamentFields.vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SDatePicker from "@/components/c/sDatePicker.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SInputNumber from "@/components/c/sInputNumber.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useLoader } from "@/composables/useLoader";
import { useUnsavedChanges } from "@/composables/useUnsavedChanges";
import { EVENT_IMAGE_MAX_SIZE, EVENT_IMAGE_TYPES } from "@/models/EventFile";
import { useAdminEventsStore } from "@/stores/adminEvents";
import type { SFormInst } from "@/types/components/c/sForm";
import type { EventDraft } from "@/types/EventDraft";
import type { MediaValue } from "@/types/MediaValue";
import {
  copyToDraft,
  createEventDraft,
  EVENT_DESCRIPTION_MAX,
  EVENT_GAME_MAX,
  EVENT_PLACE_MAX,
  EVENT_SEATS_MAX,
  EVENT_TITLE_MAX,
  toEventRow,
  toTournamentRow,
} from "@/utils/eventDraft";
import { toEvent } from "@/utils/eventRow";
import { getEventState } from "@/utils/eventState";

const { eventId = "", copiedId = "" } = defineProps<{
  /** Absent pour un nouvel événement */
  eventId?: string;
  /** Événement dont le nouveau reprend le contenu */
  copiedId?: string;
}>();

const DATE_FORMAT = "d MMMM yyyy, HH:mm";

const router = useRouter();
const adminEvents = useAdminEventsStore();
const now = useCurrentTime();

const formRef = useTemplateRef<SFormInst>("formRef");

const loading = useLoader();
const saving = useLoader();

const event = computed(() => adminEvents.events.find(({ id }) => id === eventId));
const copied = computed(() => adminEvents.events.find(({ id }) => id === copiedId));
const isMissing = computed(() => !!eventId && !event.value && !loading.loading);

const draft = ref<EventDraft>(createEventDraft());
const savedDraft = ref<EventDraft>({ ...draft.value });
const side = ref<"form" | "preview">("form");

const hasChanges = computed(() => !_.isEqual(draft.value, savedDraft.value));

const preview = computed(() => {
  const content = toEvent({
    id: "draft",
    registered_count: event.value?.registeredCount ?? 0,
    tournament: draft.value.tournament && {
      ...toTournamentRow(draft.value.tournament),
      team_count: event.value?.tournament?.teamCount ?? 0,
      drawn: event.value?.tournament?.drawn ?? false,
      winner: event.value?.tournament?.winner ?? null,
    },
    ...toEventRow(draft.value, draft.value.image.src),
  });

  return { ...content, published: true, title: content.title || "Votre événement" };
});

const imageRule: FormItemRule = {
  trigger: "blur",
  validator: (_rule, { src, file }: MediaValue) =>
    !src || !!file || /^https?:\/\//.test(src) || new Error("Doit commencer par https://"),
};

const rules: FormRules = {
  title: { required: true, whitespace: true, trigger: ["input", "blur"], message: "Requis" },
  image: imageRule,
  endsAt: {
    trigger: ["change", "blur"],
    validator: (_rule, value: number) =>
      value > draft.value.startsAt || new Error("La fin doit suivre le début"),
  },
};

function resetDraft() {
  draft.value = createEventDraft(event.value);
  savedDraft.value = createEventDraft(event.value);
}

function handleCancel() {
  resetDraft();
  formRef.value?.restoreValidation();
}

/** Déplace aussi la fin : l'événement garde sa durée */
function moveStart(startsAt: number) {
  draft.value.endsAt += startsAt - draft.value.startsAt;
  draft.value.startsAt = startsAt;
}

function openTournament() {
  router.push({ name: "admin-tournament", params: { eventId } });
}

async function load() {
  if ((eventId && !event.value) || (copiedId && !copied.value)) {
    await adminEvents.load();
  }
  resetDraft();
  if (copied.value) {
    draft.value = copyToDraft(copied.value);
  }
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
    const saved = await saving.run(() => adminEvents.save(draft.value, event.value));

    if (saved && eventId) {
      resetDraft();
    } else if (saved) {
      savedDraft.value = draft.value;
      await router.replace({ name: "admin-event", params: { eventId: saved.id } });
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
    :title="eventId ? (event?.title ?? 'Événement') : 'Nouvel événement'"
    sticky>
    <template v-if="event" #extra>
      <event-state-tag :state="getEventState(event, now)" />
    </template>
    <template v-if="!isMissing" #actions>
      <s-button v-if="event?.tournament" secondary @click="openTournament()">
        <template #icon>
          <icon-tournament />
        </template>
        Équipes et arbre
      </s-button>
      <form-actions
        :changed="hasChanges"
        :saving="saving.loading"
        @canceled="handleCancel()"
        @saved="handleSubmit()" />
    </template>
    <template #default>
      <s-alert v-if="isMissing" type="warning">
        <template #default>Cet événement n'existe pas, ou plus.</template>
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
                <s-input v-model:value="draft.title" :maxlength="EVENT_TITLE_MAX" placeholder="" />
              </s-form-item>
              <s-form-item label="Jeu (facultatif)" path="game">
                <s-input v-model:value="draft.game" :maxlength="EVENT_GAME_MAX" placeholder="" />
              </s-form-item>
              <s-form-item label="Description (facultative)" path="description">
                <s-input
                  v-model:value="draft.description"
                  :autosize="{ minRows: 4, maxRows: 14 }"
                  :maxlength="EVENT_DESCRIPTION_MAX"
                  placeholder=""
                  type="textarea" />
              </s-form-item>
              <s-form-item label="Image (en largeur, 10 Mo au plus)" path="image">
                <media-field
                  v-model="draft.image"
                  :max-size="EVENT_IMAGE_MAX_SIZE"
                  :types="EVENT_IMAGE_TYPES" />
              </s-form-item>
            </s-card>
            <s-card size="small" title="Rendez-vous">
              <s-form-item label="Début" path="startsAt">
                <s-date-picker
                  :format="DATE_FORMAT"
                  :value="draft.startsAt"
                  class="full"
                  type="datetime"
                  @update:value="moveStart($event)" />
              </s-form-item>
              <s-form-item label="Fin" path="endsAt">
                <s-date-picker
                  v-model:value="draft.endsAt"
                  :format="DATE_FORMAT"
                  class="full"
                  type="datetime" />
              </s-form-item>
              <s-form-item label="Lieu (facultatif)" path="place">
                <s-input
                  v-model:value="draft.place"
                  :maxlength="EVENT_PLACE_MAX"
                  placeholder="Un salon vocal, un serveur, une adresse…" />
              </s-form-item>
              <s-form-item
                v-if="!draft.tournament"
                label="Nombre de places (au-delà, une liste d'attente)"
                path="seats">
                <s-input-number
                  v-model:value="draft.seats"
                  :max="EVENT_SEATS_MAX"
                  :min="1"
                  :precision="0"
                  class="full"
                  clearable
                  placeholder="Illimité" />
              </s-form-item>
            </s-card>
            <s-card size="small" title="Tournoi">
              <tournament-fields
                v-model="draft.tournament"
                :date-format="DATE_FORMAT"
                :event="event" />
            </s-card>
            <s-card size="small" title="Diffusion">
              <s-form-item label="En ligne">
                <s-switch v-model:value="draft.published" />
              </s-form-item>
              <s-form-item :show-feedback="false" label="Annulé (la fiche reste en ligne)">
                <s-switch v-model:value="draft.cancelled" />
              </s-form-item>
            </s-card>
          </s-form>
          <admin-event-members v-if="event && !event.tournament" :event="event" class="members" />
        </template>
        <template #preview>
          <screen-preview tall>
            <page-backdrop>
              <page-container>
                <event-sheet :event="preview" :state="getEventState(preview, now)" />
              </page-container>
            </page-backdrop>
          </screen-preview>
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

.members {
  margin-top: 1.25rem;
}

.full {
  width: 100%;
}
</style>
