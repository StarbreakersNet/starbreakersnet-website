<script lang="ts" setup>
import type { FormRules } from "naive-ui";
import { computed, reactive, ref, useTemplateRef, watch } from "vue";
import HAlert from "@/components/c/hAlert.vue";
import HButton from "@/components/c/hButton.vue";
import HFlex from "@/components/c/hFlex.vue";
import HForm from "@/components/c/hForm.vue";
import HFormItem from "@/components/c/hFormItem.vue";
import HInput from "@/components/c/hInput.vue";
import HP from "@/components/c/hP.vue";
import { useLoader } from "@/composables/useLoader";
import { useAuthStore } from "@/stores/auth";
import type { HFormInst } from "@/types/components/c/hForm";
import { emailRule } from "@/utils/validation";

const email = defineModel<string>("email", { required: true });

const emit = defineEmits<{
  forgotten: [];
  registerAsked: [];
  confirmationSent: [];
}>();

const auth = useAuthStore();

const formRef = useTemplateRef<HFormInst>("formRef");
const form = reactive({ email: email.value, password: "" });
// À la connexion, on vérifie seulement que les champs sont remplis : les règles de complexité du
// mot de passe s'appliquent à sa création, pas aux comptes existants
const rules: FormRules = {
  email: emailRule,
  password: { required: true, trigger: ["blur"], message: "Saisissez votre mot de passe" },
};
const loggingIn = useLoader();
const resending = useLoader();
// Email du compte non confirmé, pour proposer le renvoi du lien
const unconfirmedEmail = ref<string | null>(null);

const loading = computed(() => loggingIn.loading);

async function isFormValid() {
  try {
    await formRef.value?.validate();
    return true;
  } catch {
    return false;
  }
}

async function handleSubmit() {
  // Pas de bouton désactivé : les champs remplis par le gestionnaire de mots de passe ne sont
  // visibles du script qu'après une interaction, on valide donc à l'envoi
  if (await isFormValid()) {
    const result = await loggingIn.run(() => auth.login(form.email, form.password));

    unconfirmedEmail.value = result === "unconfirmed" ? form.email : null;
  }
}

async function handleResend() {
  const address = unconfirmedEmail.value;

  if (address && (await resending.run(() => auth.resendConfirmation(address)))) {
    emit("confirmationSent");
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
    <h-form-item label="Email" path="email">
      <h-input
        v-model:value="form.email"
        :input-props="{ type: 'email', autocomplete: 'email', name: 'email' }"
        placeholder="" />
    </h-form-item>
    <h-form-item label="Mot de passe" path="password">
      <h-input
        v-model:value="form.password"
        :input-props="{ autocomplete: 'current-password', name: 'password' }"
        placeholder=""
        show-password-on="click"
        type="password" />
    </h-form-item>
    <h-flex :size="20" vertical>
      <h-alert v-if="unconfirmedEmail" type="warning">
        <h-flex vertical>
          <span>Votre adresse n'est pas encore confirmée. Lien perdu ou expiré ?</span>
          <h-button :loading="resending.loading" secondary size="small" @click="handleResend()">
            Renvoyer le mail de confirmation
          </h-button>
        </h-flex>
      </h-alert>
      <h-button
        :loading="loggingIn.loading"
        attr-type="submit"
        class="submit"
        size="large"
        type="primary">
        Se connecter
      </h-button>
    </h-flex>
    <div class="footer">
      <h-p><h-button link @click="emit('forgotten')">Mot de passe oublié ?</h-button></h-p>
      <h-p>
        Vous n'avez pas de compte ?
        <h-button link @click="emit('registerAsked')">S'inscrire</h-button>
      </h-p>
    </div>
  </h-form>
</template>
