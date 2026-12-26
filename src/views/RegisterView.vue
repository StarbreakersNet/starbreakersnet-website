<script lang="ts" setup>
import { computed, reactive, useTemplateRef, watch } from "vue";
import HA from "@/components/c/hA.vue";
import HButton from "@/components/c/hButton.vue";
import HForm from "@/components/c/hForm.vue";
import HFormItem from "@/components/c/hFormItem.vue";
import HInput from "@/components/c/hInput.vue";
import HText from "@/components/c/hText.vue";
import HP from "@/components/c/hP.vue";
import { useLoader } from "@/composables/useLoader";
import { useAuthStore } from "@/stores/auth";
import type { HFormInst } from "@/types/components/c/hForm";
import {
  emailRule,
  PASSWORD_HINT,
  passwordRule,
  USERNAME_MAX_LENGTH,
  usernameRule,
} from "@/utils/validation";

const email = defineModel<string>("email", { required: true });
const username = defineModel<string>("username", { required: true });

const emit = defineEmits<{
  registered: [];
  loginAsked: [];
}>();

const auth = useAuthStore();

const formRef = useTemplateRef<HFormInst>("formRef");
const registering = useLoader();
const form = reactive({ username: username.value, email: email.value, password: "" });
const rules = {
  username: usernameRule,
  email: emailRule,
  password: passwordRule,
};
// Règles du mot de passe affichées tant que le champ est vide, remplacées ensuite par la validation
const passwordFeedback = computed(() =>
  form.password ? undefined : PASSWORD_HINT.charAt(0).toUpperCase() + PASSWORD_HINT.slice(1)
);

const loading = computed(() => registering.loading);

async function handleSubmit() {
  if (await registering.run(() => auth.register(form.email, form.password, form.username))) {
    emit("registered");
  }
}

// Un formulaire lié directement au modèle serait validé avec une frappe de retard : le parent ne renvoie
// la valeur qu'au rendu suivant
watch(form, values => {
  username.value = values.username;
  email.value = values.email;
});

defineExpose({ loading });
</script>

<template>
  <h-form ref="formRef" :model="form" :rules="rules" @submit="handleSubmit()">
    <h-form-item label="Pseudo" path="username">
      <h-input
        v-model:value="form.username"
        :input-props="{ autocomplete: 'username', name: 'username' }"
        :maxlength="USERNAME_MAX_LENGTH"
        placeholder="" />
    </h-form-item>
    <h-form-item label="Email" path="email">
      <h-input
        v-model:value="form.email"
        :input-props="{ type: 'email', autocomplete: 'email', name: 'email' }"
        placeholder="" />
    </h-form-item>
    <h-form-item :feedback="passwordFeedback" label="Mot de passe" path="password">
      <h-input
        v-model:value="form.password"
        :input-props="{ autocomplete: 'new-password', name: 'new-password' }"
        placeholder=""
        show-password-on="click"
        type="password" />
    </h-form-item>
    <div class="footer">
      <h-button
        :disabled="!formRef?.isValid"
        :loading="registering.loading"
        attr-type="submit"
        class="submit"
        size="large"
        type="primary">
        S'inscrire
      </h-button>
      <h-text depth="3">
        En créant un compte, vous acceptez le traitement de vos données décrit dans les
        <h-a href="/mentions-legales" target="_blank">mentions légales et de confidentialité</h-a>
      </h-text>
      <h-p>
        Vous avez déjà un compte ?
        <h-button link @click="emit('loginAsked')">Se connecter</h-button>
      </h-p>
    </div>
  </h-form>
</template>
