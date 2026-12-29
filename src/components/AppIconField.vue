<script lang="ts" setup>
import { IconRestore, IconUpload } from "@tabler/icons-vue";
import type { UploadFileInfo } from "naive-ui";
import { ref } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SText from "@/components/c/sText.vue";
import SUpload from "@/components/c/sUpload.vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { APP_ICON_MAX } from "@/utils/appDraft";
import { importSvgIcon } from "@/utils/svgIcon";

/** SVG de l'icône, ou null pour garder celle du site */
const icon = defineModel<string | null>({ required: true });

const { hasFile = false } = defineProps<{
  /** L'app a déjà une icône parmi les fichiers du site */
  hasFile?: boolean;
}>();

const message = useAppMessage();

const ignored = ref<string[]>([]);

async function readFile(file: File) {
  const imported = importSvgIcon(await file.text());

  if (!imported) {
    message.warning("Ce fichier n'est pas un SVG lisible");
  } else if (imported.icon.length > APP_ICON_MAX) {
    message.warning("Cette icône est trop détaillée : simplifiez ses tracés");
  } else {
    ({ icon: icon.value, ignored: ignored.value } = imported);
  }
}

function handleFileChosen({ file: { file } }: { file: UploadFileInfo }) {
  if (file) {
    readFile(file);
  }

  // Naive UI l'enverrait lui-même
  return false;
}

function restoreFile() {
  icon.value = null;
  ignored.value = [];
}
</script>

<template>
  <s-flex :size="8" class="app-icon-field" vertical>
    <s-flex :size="8" wrap>
      <s-upload
        :show-file-list="false"
        accept="image/svg+xml,.svg"
        class="upload"
        @before-upload="handleFileChosen($event)">
        <s-button secondary size="small">
          <template #icon>
            <icon-upload />
          </template>
          {{ icon || hasFile ? "Remplacer" : "Choisir un SVG" }}
        </s-button>
      </s-upload>
      <s-button v-if="icon && hasFile" quaternary size="small" @click="restoreFile()">
        <template #icon>
          <icon-restore />
        </template>
        Icône d'origine
      </s-button>
    </s-flex>
    <s-text v-if="ignored.length" class="hint" type="warning">
      Non affiché, car pas pris en charge : {{ ignored.join(", ") }}. Vérifiez l'aperçu.
    </s-text>
    <s-text class="hint" depth="3">
      Un tracé blanc, carré de préférence. Pour la perspective au survol, rangez-le dans des groupes
      nommés level-1 (au fond), level-2 et level-3 (devant).
    </s-text>
  </s-flex>
</template>

<style lang="scss" scoped>
.app-icon-field {
  width: 100%;

  .upload {
    width: auto;
  }

  .hint {
    font-size: 0.9375rem;
  }
}
</style>
