<script lang="ts" setup>
import { computed, reactive, useTemplateRef, watch } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SP from "@/components/c/sP.vue";
import { useLoader } from "@/composables/useLoader";
import type { SFormInst } from "@/types/components/c/sForm";
import { emailRule } from "@/utils/validation";

// Formulaire réduit à une adresse, pour recevoir un lien par mail
const email = defineModel<string>("email", { required: true });

const { send } = defineProps<{
  description: string;
  submitLabel: string;
  /** Envoie le lien, et dit si c'est fait */
  send: (email: string) => Promise<boolean>;
}>();

const emit = defineEmits<{
  sent: [];
  refused: [];
  loginAsked: [];
}>();

const formRef = useTemplateRef<SFormInst>("formRef");
const sending = useLoader();
const form = reactive({ email: email.value });
const rules = { email: emailRule };

const loading = computed(() => sending.loading);

async function handleSubmit() {
  if (await sending.run(() => send(form.email))) {
    emit("sent");
  } else {
    emit("refused");
  }
}

// Un formulaire lié directement au modèle serait validé avec une frappe de retard : le parent ne renvoie
// la valeur qu'au rendu suivant
watch(
  () => form.email,
  value => {
    email.value = value;
  }
);

defineExpose({ loading });
</script>

<template>
  <s-form ref="formRef" :model="form" :rules="rules" @submit="handleSubmit()">
    <s-p class="description">{{ description }}</s-p>
    <s-form-item label="Email" path="email">
      <s-input
        v-model:value="form.email"
        :input-props="{ type: 'email', autocomplete: 'email', name: 'email' }"
        placeholder="" />
    </s-form-item>
    <s-flex :size="18" class="footer" vertical>
      <s-button
        :disabled="!formRef?.isValid"
        :loading="sending.loading"
        attr-type="submit"
        class="submit"
        size="large"
        type="primary">
        {{ submitLabel }}
      </s-button>
      <s-p><s-button link @click="emit('loginAsked')">Retour à la connexion</s-button></s-p>
    </s-flex>
  </s-form>
</template>

<style lang="scss" scoped>
.description {
  margin-bottom: 1.25rem;
}
</style>
