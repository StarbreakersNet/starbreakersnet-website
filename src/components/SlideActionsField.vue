<script lang="ts" setup>
import { IconPlus, IconTrash } from "@tabler/icons-vue";
import type { FormItemRule } from "naive-ui";
import TablerIconSelect from "@/components/TablerIconSelect.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SFormItemGi from "@/components/c/sFormItemGi.vue";
import SGrid from "@/components/c/sGrid.vue";
import SInput from "@/components/c/sInput.vue";
import SText from "@/components/c/sText.vue";
import { SLIDE_ICON_NAMES } from "@/models/SlideIconNames";
import type { SlideAction } from "@/models/SlideItem";
import { createSlideAction, SLIDE_ACTION_LABEL_MAX, SLIDE_ACTIONS_MAX } from "@/utils/slideDraft";
import { normalizeUrl } from "@/utils/url";

const actions = defineModel<SlideAction[]>({ required: true });

const { inviteLink = "" } = defineProps<{
  /** Lien imposé au premier bouton, qui ne peut alors pas être retiré */
  inviteLink?: string;
}>();

const labelRule: FormItemRule = {
  required: true,
  whitespace: true,
  trigger: ["input", "blur"],
  message: "Un texte est requis",
};

const linkRule: FormItemRule = {
  required: true,
  trigger: "blur",
  validator: (_rule, value: string) =>
    normalizeUrl(value) !== null || new Error("Une adresse en http ou https est requise"),
};

function addAction() {
  const link = actions.value.length ? "" : inviteLink;

  actions.value = [...actions.value, { ...createSlideAction(), link }];
}

function removeAction(index: number) {
  actions.value = actions.value.filter((_action, position) => position !== index);
}
</script>

<template>
  <s-flex :size="8" class="slide-actions-field" vertical>
    <div v-for="(action, index) in actions" :key="`action-${index}`">
      <s-flex class="head" justify="space-between">
        <s-text strong>{{ index === 0 ? "Bouton principal" : "Second bouton" }}</s-text>
        <s-button
          v-if="!inviteLink || index > 0"
          circle
          quaternary
          size="small"
          tooltip="Retirer ce bouton"
          @click="removeAction(index)">
          <template #icon>
            <icon-trash />
          </template>
        </s-button>
      </s-flex>
      <s-grid :x-gap="16" cols="1 420:2">
        <s-form-item-gi :path="`actions[${index}].label`" :rule="labelRule" label="Texte">
          <s-input
            v-model:value="action.label"
            :maxlength="SLIDE_ACTION_LABEL_MAX"
            placeholder="Acheter" />
        </s-form-item-gi>
        <s-form-item-gi label="Icône">
          <tabler-icon-select v-model="action.icon" :suggestions="SLIDE_ICON_NAMES" />
        </s-form-item-gi>
        <s-form-item-gi
          :path="`actions[${index}].link`"
          :rule="linkRule"
          label="Lien"
          span="1 420:2">
          <s-input
            v-model:value="action.link"
            :disabled="!!inviteLink && index === 0"
            placeholder="https://…" />
        </s-form-item-gi>
      </s-grid>
    </div>
    <s-text v-if="inviteLink && actions.length" class="hint" depth="3">
      Le lien du bouton principal est l'invitation Discord des réglages du site.
    </s-text>
    <s-text v-if="actions.length" class="hint" depth="3">
      Tapez dans "Icône" le nom de n'importe quelle icône de tabler.io, en anglais.
    </s-text>
    <div v-if="actions.length < SLIDE_ACTIONS_MAX">
      <s-button secondary size="small" @click="addAction()">
        <template #icon>
          <icon-plus />
        </template>
        Ajouter un bouton
      </s-button>
    </div>
  </s-flex>
</template>

<style lang="scss" scoped>
.slide-actions-field {
  .head {
    margin-bottom: 0.25rem;
  }

  .hint {
    font-size: 0.9375rem;
  }
}
</style>
