<script lang="ts" setup>
import { IconPhotoUp } from "@tabler/icons-vue";
import { type UploadFileInfo, useThemeVars } from "naive-ui";
import { onBeforeUnmount, ref, watch } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SText from "@/components/c/sText.vue";
import SUpload from "@/components/c/sUpload.vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { formatFileSize } from "@/utils/fileSize";

// Une image de l'appareil du membre, réduite seulement au moment de l'envoi
const file = defineModel<File | null>({ required: true });

const { disabled = false } = defineProps<{
  disabled?: boolean;
}>();

/** Bien plus que la limite d'envoi : la capture est réduite avant */
const SOURCE_MAX_SIZE = 50 * 1024 * 1024;

const themeVars = useThemeVars();
const message = useAppMessage();

const preview = ref("");

function handleFileChosen({ file: { file: chosen } }: { file: UploadFileInfo }) {
  if (chosen && !chosen.type.startsWith("image/")) {
    message.warning("Choisissez une image. Pour une vidéo, envoyez son lien YouTube ou Twitch");
  } else if (chosen && chosen.size > SOURCE_MAX_SIZE) {
    message.warning(
      `Cette image pèse ${formatFileSize(chosen.size)}, la limite est de ${formatFileSize(SOURCE_MAX_SIZE)}`
    );
  } else if (chosen) {
    file.value = chosen;
  }

  // Naive UI l'enverrait lui-même
  return false;
}

function releasePreview() {
  URL.revokeObjectURL(preview.value);
}

watch(file, chosen => {
  releasePreview();
  preview.value = chosen ? URL.createObjectURL(chosen) : "";
});

onBeforeUnmount(releasePreview);
</script>

<template>
  <s-flex :size="12" class="capture-field" vertical>
    <img v-if="preview" :src="preview" alt="Aperçu" class="preview" />
    <s-flex :size="12" wrap>
      <s-upload
        :disabled="disabled"
        :show-file-list="false"
        accept="image/*"
        class="upload"
        @before-upload="handleFileChosen($event)">
        <s-button :disabled="disabled" secondary>
          <template #icon>
            <icon-photo-up />
          </template>
          {{ file ? "Changer d'image" : "Choisir une image" }}
        </s-button>
      </s-upload>
      <s-text v-if="file" class="name" depth="3">{{ file.name }}</s-text>
    </s-flex>
  </s-flex>
</template>

<style lang="scss" scoped>
.capture-field {
  width: 100%;

  .upload {
    width: auto;
  }

  .preview {
    width: 100%;
    max-height: 18rem;
    object-fit: contain;
    border-radius: 1rem;
    background: v-bind("themeVars.actionColor");
  }

  .name {
    overflow-wrap: anywhere;
  }
}
</style>
