<script lang="ts" setup>
import SButton from "@/components/c/sButton.vue";
import SText from "@/components/c/sText.vue";

// Boutons d'un formulaire du back office, dans l'en-tête de sa page
const { changed, saving = false } = defineProps<{
  /** Il reste des modifications à enregistrer */
  changed: boolean;
  saving?: boolean;
}>();

const emit = defineEmits<{
  canceled: [];
  saved: [];
}>();
</script>

<template>
  <s-text v-if="changed" class="state" depth="3">Modifications non enregistrées</s-text>
  <s-button :disabled="!changed || saving" secondary @click="emit('canceled')">Annuler</s-button>
  <s-button :disabled="!changed" :loading="saving" type="primary" @click="emit('saved')">
    Enregistrer
  </s-button>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.state {
  margin-right: 0.25rem;
  font-size: 0.8125rem;

  @media (max-width: variables.$sn-phone) {
    display: none;
  }
}
</style>
