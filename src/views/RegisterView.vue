<script lang="ts" setup>
import { computed, reactive, useTemplateRef, watch } from "vue";
import SA from "@/components/c/sA.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SText from "@/components/c/sText.vue";
import SP from "@/components/c/sP.vue";
import { useLoader } from "@/composables/useLoader";
import { useAuthStore } from "@/stores/auth";
import type { SFormInst } from "@/types/components/c/sForm";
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
  refused: [];
  loginAsked: [];
}>();

const auth = useAuthStore();

const formRef = useTemplateRef<SFormInst>("formRef");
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
  } else {
    emit("refused");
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
  <s-form ref="formRef" :model="form" :rules="rules" @submit="handleSubmit()">
    <s-form-item label="Pseudo" path="username">
      <s-input
        v-model:value="form.username"
        :input-props="{ autocomplete: 'username', name: 'username' }"
        :maxlength="USERNAME_MAX_LENGTH"
        placeholder="" />
    </s-form-item>
    <s-form-item label="Email" path="email">
      <s-input
        v-model:value="form.email"
        :input-props="{ type: 'email', autocomplete: 'email', name: 'email' }"
        placeholder="" />
    </s-form-item>
    <s-form-item :feedback="passwordFeedback" label="Mot de passe" path="password">
      <s-input
        v-model:value="form.password"
        :input-props="{ autocomplete: 'new-password', name: 'new-password' }"
        placeholder=""
        show-password-on="click"
        type="password" />
    </s-form-item>
    <s-flex :size="18" class="footer" vertical>
      <s-button
        :disabled="!formRef?.isValid"
        :loading="registering.loading"
        attr-type="submit"
        class="submit"
        size="large"
        type="primary">
        S'inscrire
      </s-button>
      <s-text depth="3">
        En créant un compte, vous acceptez le traitement de vos données décrit dans les
        <s-a href="/mentions-legales" target="_blank">mentions légales et de confidentialité</s-a>
      </s-text>
      <s-p>
        Vous avez déjà un compte ?
        <s-button link @click="emit('loginAsked')">Se connecter</s-button>
      </s-p>
    </s-flex>
  </s-form>
</template>
