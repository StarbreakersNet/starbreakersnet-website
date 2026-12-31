<script lang="ts" setup>
import { computed, ref, useTemplateRef, watch } from "vue";
import { IconCheck, IconX } from "@tabler/icons-vue";
import { useRoute, useRouter } from "vue-router";
import AuthPanel from "@/components/AuthPanel.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SModal from "@/components/c/sModal.vue";
import SP from "@/components/c/sP.vue";
import EmailLinkForm from "@/components/EmailLinkForm.vue";
import { AUTH_NOTICES, AUTH_STEPS } from "@/models/AuthStep";
import { GLASS_BUTTON } from "@/models/GlassButton";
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
const successes = ref(0);
const refusals = ref(0);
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

  if (next in AUTH_NOTICES) {
    successes.value++;
  }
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
  <s-modal
    :block-scroll="!user.infos.connected"
    :mask-closable="false"
    :show="Boolean(linkedStep) && !user.infos.connected"
    transform-origin="center"
    @update:show="close()">
    <div :class="{ connected: user.infos.connected }" class="auth-gate">
      <auth-panel
        :backward="backward"
        :connected="user.infos.connected"
        :greeting="greeting"
        :heading="content.heading"
        :loading="viewRef?.loading"
        :refusals
        :step="step"
        :subtitle="content.subtitle"
        :successes>
        <template #ring>
          <icon-check v-if="user.infos.connected" />
          <span v-else-if="newUsername" :key="newUsername.charAt(0)" class="initial">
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
          @refused="refusals++"
          @register-asked="goTo('register')" />
        <register-view
          v-else-if="step === 'register'"
          ref="viewRef"
          v-model:email="email"
          v-model:username="username"
          @login-asked="goTo('login')"
          @refused="refusals++"
          @registered="goTo('registered')" />
        <email-link-form
          v-else-if="step === 'forgot'"
          ref="viewRef"
          v-model:email="email"
          :send="auth.requestPasswordReset"
          description="Saisissez l'adresse email de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe."
          submit-label="Envoyer le lien"
          @login-asked="goTo('login')"
          @refused="refusals++"
          @sent="goTo('resetSent')" />
        <email-link-form
          v-else-if="step === 'expired'"
          ref="viewRef"
          v-model:email="email"
          :send="auth.resendConfirmation"
          description="Il a expiré ou a déjà servi. Si votre adresse est déjà confirmée, connectez-vous. Sinon, saisissez-la pour recevoir un nouveau lien de confirmation."
          submit-label="Renvoyer le lien"
          @login-asked="goTo('login')"
          @refused="refusals++"
          @sent="goTo('confirmationSent')" />
        <div v-else>
          <s-p>{{ notice }}</s-p>
          <s-flex :size="18" class="footer" vertical>
            <s-p v-if="step === 'registered'">
              <s-button link @click="goTo('forgot')">Mot de passe oublié ?</s-button>
            </s-p>
            <s-p><s-button link @click="goTo('login')">Retour à la connexion</s-button></s-p>
          </s-flex>
        </div>
      </auth-panel>
      <s-button circle class="close" v-bind="GLASS_BUTTON" @click="close()">
        <template #icon>
          <icon-x />
        </template>
      </s-button>
    </div>
  </s-modal>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.auth-gate {
  position: relative;

  .close {
    position: absolute;
    top: 1.75rem;
    right: 1.75rem;
    z-index: 4;

    @media (max-width: variables.$sn-tablet) {
      top: 1rem;
      right: 1rem;
    }
  }

  .initial {
    font-size: 1.35em;
  }

  // Connecté : la page est déjà là, et l'anneau s'efface juste après elle
  &.connected {
    .close {
      opacity: 0;
    }

    @media (prefers-reduced-motion: no-preference) {
      &.fade-in-scale-up-transition-leave-active {
        transition: opacity 0.25s ease 0.75s;
      }

      &.fade-in-scale-up-transition-leave-to {
        transform: none;
      }
    }
  }
}
</style>

<style lang="scss">
// La fenêtre est hors du composant : pendant qu'elle s'en va, on peut déjà cliquer sur la page
.n-modal-container:has(.auth-gate.connected) {
  pointer-events: none;
}
</style>
