<script lang="ts" setup>
import CardSkeleton from "@/components/CardSkeleton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import { useMediaQuery } from "@/composables/useMediaQuery";
import { TABLET_QUERY } from "@/models/ScreenQuery";

/** Sur petit écran, ce qui est montré : le formulaire ou l'aperçu */
const side = defineModel<"form" | "preview">("side", { default: "form" });

const { loading = false } = defineProps<{
  loading?: boolean;
}>();

defineSlots<{
  form(): unknown;
  preview(): unknown;
}>();

const isNarrow = useMediaQuery(TABLET_QUERY);
</script>

<template>
  <div class="admin-editor">
    <s-flex v-if="isNarrow" justify="center">
      <s-radio-group v-model:value="side">
        <s-radio-button value="form">Formulaire</s-radio-button>
        <s-radio-button value="preview">Aperçu</s-radio-button>
      </s-radio-group>
    </s-flex>
    <div v-show="!isNarrow || side === 'form'">
      <s-flex v-if="loading" :size="16" vertical>
        <card-skeleton :fields="2" />
        <card-skeleton :fields="3" />
      </s-flex>
      <slot v-else name="form" />
    </div>
    <div v-show="!isNarrow || side === 'preview'" class="preview">
      <s-skeleton v-if="loading" class="screen" />
      <slot v-else name="preview" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.admin-editor {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 1.25rem;
  align-items: start;

  .preview {
    position: sticky;
    top: 9.5rem;
  }

  .screen {
    height: auto;
    aspect-ratio: 16 / 10;
  }

  @media (max-width: variables.$sn-tablet) {
    grid-template-columns: minmax(0, 1fr);

    .preview {
      position: static;
    }
  }
}
</style>
