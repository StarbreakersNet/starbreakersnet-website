<script lang="ts" setup>
import { computed, ref, useTemplateRef, watch } from "vue";
import { IconX } from "@tabler/icons-vue";
import { useRoute, useRouter } from "vue-router";
import AuthPanel from "@/components/AuthPanel.vue";
import HButton from "@/components/c/hButton.vue";
import HModal from "@/components/c/hModal.vue";
import EmailLinkForm from "@/components/EmailLinkForm.vue";
import { AUTH_NOTICES, AUTH_STEPS } from "@/models/AuthStep";
import { useAuthStore } from "@/stores/auth";
import { useUserStore } from "@/stores/user";
import type { AuthStep } from "@/types/AuthStep";
import LoginView from "@/views/LoginView.vue";
import RegisterView from "@/views/RegisterView.vue";

// Connexion en plein écran, pilotée par l'URL (?login=1&redirect=/account) : la garde du router peut
// l'ouvrir, et le bouton "précédent" la referme. "login" peut aussi nommer une autre étape.
const LINKED_STEPS: Record<string, AuthStep> = {
  "1": "login",
  "register": "register",
  "forgot": "forgot",
  "expired": "expired",
};

const auth = useAuthStore();
const user = useUserStore();
const route = useRoute();
const router = useRouter();

const viewRef = useTemplateRef<{ loading: boolean }>("viewRef");

const step = ref<AuthStep>("login");
const backward = ref(false);
// Gardés d'une étape à l'autre
const email = ref("");
const username = ref("");

const linkedStep = computed(() => LINKED_STEPS[String(route.query.login)]);
const content = computed(() => AUTH_STEPS[step.value]);
const notice = computed(() => AUTH_NOTICES[step.value]);
const newUsername = computed(() => (step.value === "register" ? username.value.trim() : ""));
const greeting = computed(() =>
  newUsername.value ? `Bienvenue ${newUsername.value}` : content.value.greeting
);

function goTo(next: AuthStep) {
  backward.value = next === "login";
  step.value = next;
}

function getRedirect() {
  const redirect = route.query.redirect;

  // Uniquement un chemin interne, pour éviter une redirection vers un autre site
  if (typeof redirect === "string" && redirect.startsWith("/") && !redirect.startsWith("//")) {
    return redirect;
  }
  return null;
}

function close() {
  const query = { ...route.query };
  delete query.login;
  delete query.redirect;
  router.replace({ query });
}

function leave() {
  const redirect = getRedirect();

  if (redirect) {
    router.replace(redirect);
  } else {
    close();
  }
}

// Connexion réussie ici ou dans un autre onglet, inscription sans confirmation d'email, ou membre déjà
// connecté qui suit un lien vers la connexion
watch(
  [linkedStep, () => user.infos.connected],
  ([linked, connected], [previous]) => {
    if (linked && connected) {
      leave();
    } else if (linked && linked !== previous) {
      backward.value = false;
      step.value = linked;
    }
  },
  { immediate: true }
);
</script>

<template>
  <h-modal
    :mask-closable="false"
    :show="Boolean(linkedStep) && !user.infos.connected"
    transform-origin="center"
    @update:show="close()">
    <div class="auth-gate">
      <auth-panel
        :backward="backward"
        :greeting="greeting"
        :heading="content.heading"
        :loading="viewRef?.loading"
        :step="step"
        :subtitle="content.subtitle">
        <template #ring>
          <span v-if="newUsername" :key="newUsername.charAt(0)" class="initial">
            {{ newUsername.charAt(0).toUpperCase() }}
          </span>
          <component :is="content.icon" v-else />
        </template>
        <login-view
          v-if="step === 'login'"
          ref="viewRef"
          v-model:email="email"
          @confirmation-sent="goTo('confirmationSent')"
          @forgotten="goTo('forgot')"
          @register-asked="goTo('register')" />
        <register-view
          v-else-if="step === 'register'"
          ref="viewRef"
          v-model:email="email"
          v-model:username="username"
          @login-asked="goTo('login')"
          @registered="goTo('registered')" />
        <email-link-form
          v-else-if="step === 'forgot'"
          ref="viewRef"
          v-model:email="email"
          :send="auth.requestPasswordReset"
          description="Saisissez l'adresse email de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe."
          submit-label="Envoyer le lien"
          @login-asked="goTo('login')"
          @sent="goTo('resetSent')" />
        <email-link-form
          v-else-if="step === 'expired'"
          ref="viewRef"
          v-model:email="email"
          :send="auth.resendConfirmation"
          description="Il a expiré ou a déjà servi. Si votre adresse est déjà confirmée, connectez-vous. Sinon, saisissez-la pour recevoir un nouveau lien de confirmation."
          submit-label="Renvoyer le lien"
          @login-asked="goTo('login')"
          @sent="goTo('confirmationSent')" />
        <div v-else>
          <p>{{ notice }}</p>
          <div class="footer">
            <p v-if="step === 'registered'">
              <h-button link @click="goTo('forgot')">Mot de passe oublié ?</h-button>
            </p>
            <p><h-button link @click="goTo('login')">Retour à la connexion</h-button></p>
          </div>
        </div>
      </auth-panel>
      <h-button circle class="close" @click="close()">
        <template #icon>
          <icon-x />
        </template>
      </h-button>
    </div>
  </h-modal>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.auth-gate {
  position: relative;

  .close {
    position: absolute;
    top: 28px;
    right: 28px;
    z-index: 4;

    @media (max-width: variables.$sn-tablet) {
      --n-color: rgb(255 255 255 / 0.16) !important;
      --n-color-hover: rgb(255 255 255 / 0.28) !important;
      --n-color-focus: rgb(255 255 255 / 0.28) !important;
      --n-text-color: #fff !important;
      --n-text-color-hover: #fff !important;
      --n-text-color-focus: #fff !important;

      top: 16px;
      right: 16px;
    }
  }

  .initial {
    font-size: 1.35em;
  }
}
</style>
