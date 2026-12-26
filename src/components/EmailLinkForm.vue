<script lang="ts" setup>
import { computed, reactive, useTemplateRef, watch } from "vue";
import HButton from "@/components/c/hButton.vue";
import HForm from "@/components/c/hForm.vue";
import HFormItem from "@/components/c/hFormItem.vue";
import HInput from "@/components/c/hInput.vue";
import HP from "@/components/c/hP.vue";
import { useLoader } from "@/composables/useLoader";
import type { HFormInst } from "@/types/components/c/hForm";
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
  loginAsked: [];
}>();

const formRef = useTemplateRef<HFormInst>("formRef");
const sending = useLoader();
const form = reactive({ email: email.value });
const rules = { email: emailRule };

const loading = computed(() => sending.loading);

async function handleSubmit() {
  if (await sending.run(() => send(form.email))) {
    emit("sent");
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
  <h-form ref="formRef" :model="form" :rules="rules" @submit="handleSubmit()">
    <h-p class="description">{{ description }}</h-p>
    <h-form-item label="Email" path="email">
      <h-input
        v-model:value="form.email"
        :input-props="{ type: 'email', autocomplete: 'email', name: 'email' }"
        placeholder="" />
    </h-form-item>
    <div class="footer">
      <h-button
        :disabled="!formRef?.isValid"
        :loading="sending.loading"
        attr-type="submit"
        class="submit"
        size="large"
        type="primary">
        {{ submitLabel }}
      </h-button>
      <h-p><h-button link @click="emit('loginAsked')">Retour à la connexion</h-button></h-p>
    </div>
  </h-form>
</template>

<style lang="scss" scoped>
.description {
  margin-bottom: 1.25rem;
}
</style>
