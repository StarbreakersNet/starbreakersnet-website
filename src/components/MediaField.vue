<script lang="ts" setup>
import { IconUpload, IconX } from "@tabler/icons-vue";
import type { UploadFileInfo } from "naive-ui";
import { computed, onBeforeUnmount } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SInput from "@/components/c/sInput.vue";
import SText from "@/components/c/sText.vue";
import SUpload from "@/components/c/sUpload.vue";
import { useAppMessage } from "@/composables/useAppMessage";
import type { MediaValue } from "@/types/MediaValue";
import { formatFileSize } from "@/utils/fileSize";

// Un fichier de l'ordinateur, ou le lien d'un fichier déjà en ligne
const media = defineModel<MediaValue>({ required: true });

const { types, maxSize } = defineProps<{
  /** Types MIME acceptés */
  types: string[];
  maxSize: number;
}>();

const message = useAppMessage();

const isLink = computed(
  () => !media.value.file && !!media.value.src && !media.value.src.startsWith("/")
);

const summary = computed(() => {
  const { file, src } = media.value;

  if (file) {
    return `${file.name} (${formatFileSize(file.size)})`;
  }
  return src?.split("/").pop() ?? "";
});

function releasePreview() {
  if (media.value.file && media.value.src) {
    URL.revokeObjectURL(media.value.src);
  }
}

function setMedia(value: MediaValue) {
  releasePreview();
  media.value = value;
}

function handleFileChosen({ file: { file } }: { file: UploadFileInfo }) {
  if (file && !types.includes(file.type)) {
    message.warning("Ce format n'est pas accepté");
  } else if (file && file.size > maxSize) {
    message.warning(
      `Ce fichier pèse ${formatFileSize(file.size)}, la limite est de ${formatFileSize(maxSize)}`
    );
  } else if (file) {
    setMedia({ src: URL.createObjectURL(file), file });
  }

  // Naive UI l'enverrait lui-même
  return false;
}

onBeforeUnmount(releasePreview);
</script>

<template>
  <s-flex :size="10" class="media-field" vertical>
    <s-flex :size="8" wrap>
      <s-upload
        :accept="types.join(',')"
        :show-file-list="false"
        class="upload"
        @before-upload="handleFileChosen($event)">
        <s-button secondary size="small">
          <template #icon>
            <icon-upload />
          </template>
          {{ media.src ? "Remplacer" : "Choisir un fichier" }}
        </s-button>
      </s-upload>
      <s-button
        v-if="media.src"
        quaternary
        size="small"
        @click="setMedia({ src: null, file: null })">
        <template #icon>
          <icon-x />
        </template>
        Retirer
      </s-button>
      <s-text v-if="media.src && !isLink" class="summary" depth="3">{{ summary }}</s-text>
    </s-flex>
    <s-input
      v-if="!media.src || isLink"
      :value="media.src ?? ''"
      placeholder="Ou un lien : https://…"
      @update:value="setMedia({ src: $event.trim() || null, file: null })" />
  </s-flex>
</template>

<style lang="scss" scoped>
.media-field {
  width: 100%;

  .upload {
    width: auto;
  }

  .summary {
    overflow-wrap: anywhere;
    font-size: 0.9375rem;
  }
}
</style>
