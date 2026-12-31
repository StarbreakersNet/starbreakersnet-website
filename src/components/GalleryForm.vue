<script lang="ts" setup>
import type { FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef } from "vue";
import CaptureField from "@/components/CaptureField.vue";
import SButton from "@/components/c/sButton.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSelect from "@/components/c/sSelect.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useGalleryStore } from "@/stores/gallery";
import { PENDING_MAX, useMyGalleryStore } from "@/stores/myGallery";
import type { SFormInst } from "@/types/components/c/sForm";
import type { GalleryDraft } from "@/types/GalleryDraft";
import { parseClipLink } from "@/utils/clips";
import { GALLERY_GAME_MAX, GALLERY_TITLE_MAX } from "@/utils/galleryRow";

// Envoi d'une capture ou d'un clip à la galerie
const gallery = useGalleryStore();
const myGallery = useMyGalleryStore();

const formRef = useTemplateRef<SFormInst>("formRef");
const sending = useLoader();
const draft = ref(createDraft());

const isFull = computed(() => myGallery.pendingCount >= PENDING_MAX);
const gameOptions = computed(() => gallery.games.map(game => ({ value: game, label: game })));

const rules: FormRules = {
  file: {
    trigger: "change",
    validator: () => !!draft.value.file || new Error("Choisissez une image"),
  },
  link: {
    trigger: "blur",
    validator: (_rule, value: string) =>
      !!parseClipLink(value) || new Error("Le lien d'une vidéo YouTube ou d'un clip Twitch"),
  },
  title: { required: true, whitespace: true, trigger: ["input", "blur"], message: "Requis" },
};

function createDraft(kind: GalleryDraft["kind"] = "capture"): GalleryDraft {
  return { kind, title: "", game: "", file: null, link: "" };
}

// Un jeu absent de la liste se saisit : la liste garde alors le texte tel quel
function setGame(game: string | null) {
  draft.value.game = (game ?? "").trim().slice(0, GALLERY_GAME_MAX);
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
  if (!sending.loading && !isFull.value && (await isFormValid())) {
    if (await sending.run(() => myGallery.send(draft.value))) {
      draft.value = createDraft(draft.value.kind);
      formRef.value?.restoreValidation();
    }
  }
}

onMounted(gallery.loadGames);
</script>

<template>
  <s-form
    ref="formRef"
    :disabled="isFull || sending.loading"
    :model="draft"
    :rules="rules"
    @submit="handleSubmit()">
    <s-form-item :show-label="false" path="kind">
      <s-radio-group v-model:value="draft.kind">
        <s-radio-button value="capture">Une capture</s-radio-button>
        <s-radio-button value="clip">Un clip</s-radio-button>
      </s-radio-group>
    </s-form-item>
    <s-form-item v-if="draft.kind === 'capture'" key="file" label="Image" path="file">
      <capture-field v-model="draft.file" :disabled="isFull || sending.loading" />
    </s-form-item>
    <s-form-item v-else key="link" label="Lien YouTube ou Twitch" path="link">
      <s-input v-model:value="draft.link" placeholder="https://…" />
    </s-form-item>
    <s-form-item label="Titre" path="title">
      <s-input v-model:value="draft.title" :maxlength="GALLERY_TITLE_MAX" placeholder="" />
    </s-form-item>
    <s-form-item label="Jeu (facultatif)" path="game">
      <s-select
        :options="gameOptions"
        :value="draft.game || null"
        clearable
        filterable
        placeholder="Choisissez ou écrivez"
        tag
        @update:value="setGame($event)" />
    </s-form-item>
    <s-text class="notice" depth="3" tag="p">
      <template v-if="isFull">
        Vous avez {{ PENDING_MAX }} envois en attente, c'est le maximum. Attendez leur validation,
        ou supprimez-en un.
      </template>
      <template v-else>
        N'envoyez que ce qui est à vous. Une fois validé, tout le monde le verra, avec votre pseudo.
      </template>
    </s-text>
    <s-button :disabled="isFull" :loading="sending.loading" attr-type="submit" type="primary">
      Envoyer
    </s-button>
  </s-form>
</template>

<style lang="scss" scoped>
.notice {
  margin-bottom: 1.25rem;
}
</style>
