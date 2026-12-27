<script lang="ts" setup>
import { computed, reactive, useTemplateRef } from "vue";
import { IconKeyFilled } from "@tabler/icons-vue";
import AuthPanel from "@/components/AuthPanel.vue";
import { useLoader } from "@/composables/useLoader";
import { useRouter } from "vue-router";
import type { SFormInst } from "@/types/components/c/sForm";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SButton from "@/components/c/sButton.vue";
import SP from "@/components/c/sP.vue";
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

const formRef = useTemplateRef<SFormInst>("formRef");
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
    <s-form
      v-if="auth.passwordRecovery"
      ref="formRef"
      :model="form"
      :rules="rules"
      @submit="handleSubmit()">
      <s-form-item label="Nouveau mot de passe" path="password">
        <s-input
          v-model:value="form.password"
          :input-props="{ autocomplete: 'new-password' }"
          placeholder=""
          show-password-on="click"
          type="password" />
      </s-form-item>
      <s-form-item label="Confirmer le nouveau mot de passe" path="passwordConfirmation">
        <s-input
          v-model:value="form.passwordConfirmation"
          :input-props="{ autocomplete: 'new-password' }"
          placeholder=""
          show-password-on="click"
          type="password" />
      </s-form-item>
      <s-flex :size="18" class="footer" vertical>
        <s-button
          :disabled="!formRef?.isValid"
          :loading="saving.loading"
          attr-type="submit"
          class="submit"
          size="large"
          type="primary">
          Enregistrer le mot de passe
        </s-button>
      </s-flex>
    </s-form>
    <div v-else>
      <s-p>
        Ce lien de réinitialisation est invalide, a expiré ou a déjà été utilisé. Demandez-en un
        nouveau, il arrive par mail.
      </s-p>
      <s-flex :size="18" class="footer" vertical>
        <s-button class="submit" size="large" type="primary" @click="openAuth('forgot')">
          Recevoir un nouveau lien
        </s-button>
        <s-p><s-button link @click="openAuth('1')">Retour à la connexion</s-button></s-p>
      </s-flex>
    </div>
  </auth-panel>
</template>

<style lang="scss" scoped>
// Sur téléphone, l'en-tête du site recouvre le haut de l'anneau
.reset-password {
  --header-space: 2.75rem;

  min-height: 100%;
  padding-bottom: var(--bar-height);
}
</style>
