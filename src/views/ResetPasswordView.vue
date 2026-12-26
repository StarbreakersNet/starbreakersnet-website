<script lang="ts" setup>
import { computed, reactive, useTemplateRef } from "vue";
import { IconKeyFilled } from "@tabler/icons-vue";
import AuthPanel from "@/components/AuthPanel.vue";
import { useLoader } from "@/composables/useLoader";
import { useRouter } from "vue-router";
import type { HFormInst } from "@/types/components/c/hForm";
import HForm from "@/components/c/hForm.vue";
import HFormItem from "@/components/c/hFormItem.vue";
import HInput from "@/components/c/hInput.vue";
import HButton from "@/components/c/hButton.vue";
import HP from "@/components/c/hP.vue";
import { useAuthStore } from "@/stores/auth";
import { useAppMessage } from "@/composables/useAppMessage";
import { passwordConfirmationRule, passwordRule } from "@/utils/validation";

const RECOVERY = {
  heading: "Nouveau mot de passe",
  greeting: "Vous y êtes presque",
  subtitle: "Choisissez-en un nouveau, et vous êtes connecté.",
};
const INVALID_LINK = {
  heading: "Ce lien ne marche plus",
  greeting: "Trop tard pour ce lien",
  subtitle: "Un nouveau, et c'est reparti.",
};

const auth = useAuthStore();
const message = useAppMessage();
const router = useRouter();

const formRef = useTemplateRef<HFormInst>("formRef");
const saving = useLoader();
const form = reactive({
  password: "",
  passwordConfirmation: "",
});
const rules = {
  password: passwordRule,
  passwordConfirmation: passwordConfirmationRule(() => form.password),
};

const content = computed(() => (auth.passwordRecovery ? RECOVERY : INVALID_LINK));

// Étape de la connexion à ouvrir (voir AuthGate.vue)
function openAuth(login: string) {
  router.replace({ name: "home", query: { login } });
}

async function handleSubmit() {
  const response = await saving.run(() => auth.resetPassword(form.password));

  if (response) {
    message.success("Mot de passe modifié, vous êtes connecté");
    await router.replace({ name: "home" });
  }
}
</script>

<template>
  <auth-panel
    class="reset-password"
    :greeting="content.greeting"
    :heading="content.heading"
    :loading="saving.loading"
    :subtitle="content.subtitle"
    step="reset">
    <template #ring>
      <icon-key-filled />
    </template>
    <!-- Le formulaire n'apparaît qu'après l'événement PASSWORD_RECOVERY (lien valide) -->
    <h-form
      v-if="auth.passwordRecovery"
      ref="formRef"
      :model="form"
      :rules="rules"
      @submit="handleSubmit()">
      <h-form-item label="Nouveau mot de passe" path="password">
        <h-input
          v-model:value="form.password"
          :input-props="{ autocomplete: 'new-password' }"
          placeholder=""
          show-password-on="click"
          type="password" />
      </h-form-item>
      <h-form-item label="Confirmer le nouveau mot de passe" path="passwordConfirmation">
        <h-input
          v-model:value="form.passwordConfirmation"
          :input-props="{ autocomplete: 'new-password' }"
          placeholder=""
          show-password-on="click"
          type="password" />
      </h-form-item>
      <div class="footer">
        <h-button
          :disabled="!formRef?.isValid"
          :loading="saving.loading"
          attr-type="submit"
          class="submit"
          size="large"
          type="primary">
          Enregistrer le mot de passe
        </h-button>
      </div>
    </h-form>
    <div v-else>
      <h-p>
        Ce lien de réinitialisation est invalide, a expiré ou a déjà été utilisé. Demandez-en un
        nouveau, il arrive par mail.
      </h-p>
      <div class="footer">
        <h-button class="submit" size="large" type="primary" @click="openAuth('forgot')">
          Recevoir un nouveau lien
        </h-button>
        <h-p><h-button link @click="openAuth('1')">Retour à la connexion</h-button></h-p>
      </div>
    </div>
  </auth-panel>
</template>

<style lang="scss" scoped>
// Sur téléphone, l'en-tête du site recouvre le haut de l'anneau
.reset-password {
  --header-space: 2.75rem;
}
</style>
