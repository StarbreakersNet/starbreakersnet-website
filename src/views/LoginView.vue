<script lang="ts" setup>
import type { FormRules } from "naive-ui";
import { computed, reactive, ref, useTemplateRef, watch } from "vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SP from "@/components/c/sP.vue";
import { useLoader } from "@/composables/useLoader";
import { useAuthStore } from "@/stores/auth";
import type { SFormInst } from "@/types/components/c/sForm";
import { emailRule } from "@/utils/validation";

const email = defineModel<string>("email", { required: true });

const emit = defineEmits<{
  forgotten: [];
  refused: [];
  registerAsked: [];
  confirmationSent: [];
}>();

const auth = useAuthStore();

const formRef = useTemplateRef<SFormInst>("formRef");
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

    if (result !== "ok") {
      emit("refused");
    }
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
  <s-form ref="formRef" :model="form" :rules="rules" @submit="handleSubmit()">
    <s-form-item label="Email" path="email">
      <s-input
        v-model:value="form.email"
        :input-props="{ type: 'email', autocomplete: 'email', name: 'email' }"
        placeholder="" />
    </s-form-item>
    <s-form-item label="Mot de passe" path="password">
      <s-input
        v-model:value="form.password"
        :input-props="{ autocomplete: 'current-password', name: 'password' }"
        placeholder=""
        show-password-on="click"
        type="password" />
    </s-form-item>
    <s-flex :size="20" vertical>
      <s-alert v-if="unconfirmedEmail" type="warning">
        <s-flex vertical>
          <span>Votre adresse n'est pas encore confirmée. Lien perdu ou expiré ?</span>
          <s-button :loading="resending.loading" secondary size="small" @click="handleResend()">
            Renvoyer le mail de confirmation
          </s-button>
        </s-flex>
      </s-alert>
      <s-button
        :loading="loggingIn.loading"
        attr-type="submit"
        class="submit"
        size="large"
        type="primary">
        Se connecter
      </s-button>
    </s-flex>
    <s-flex :size="18" class="footer" vertical>
      <s-p><s-button link @click="emit('forgotten')">Mot de passe oublié ?</s-button></s-p>
      <s-p>
        Vous n'avez pas de compte ?
        <s-button link @click="emit('registerAsked')">S'inscrire</s-button>
      </s-p>
    </s-flex>
  </s-form>
</template>
