<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconTrash, IconUserFilled } from "@tabler/icons-vue";
import GlassPanel from "@/components/GlassPanel.vue";
import AppRing from "@/components/AppRing.vue";
import DeleteAccountModal from "@/components/DeleteAccountModal.vue";
import HForm from "@/components/c/hForm.vue";
import HInput from "@/components/c/hInput.vue";
import HAlert from "@/components/c/hAlert.vue";
import HGrid from "@/components/c/hGrid.vue";
import HCard from "@/components/c/hCard.vue";
import HFlex from "@/components/c/hFlex.vue";
import HFormItemGi from "@/components/c/hFormItemGi.vue";
import HButton from "@/components/c/hButton.vue";
import HH1 from "@/components/c/hH1.vue";
import HH2 from "@/components/c/hH2.vue";
import HP from "@/components/c/hP.vue";
import HThemeProvider from "@/components/c/hThemeProvider.vue";
import HTooltip from "@/components/c/hTooltip.vue";
import type { FormRules } from "naive-ui";
import { computed, onMounted, reactive, ref, useTemplateRef, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useLoader } from "@/composables/useLoader";
import { useAppMessage } from "@/composables/useAppMessage";
import { useUserStore } from "@/stores/user";
import { useAuthStore } from "@/stores/auth";
import type { HFormInst } from "@/types/components/c/hForm";
import {
  currentPasswordRule,
  emailRule,
  passwordConfirmationRule,
  passwordRule,
  USERNAME_MAX_LENGTH,
  usernameRule,
} from "@/utils/validation";
import { formatUserTag } from "@/utils/userTag";

const themeVars = useThemeVars();

const EMAIL_CHANGE_TEXT =
  "Un lien de confirmation a été envoyé à votre adresse actuelle et à la nouvelle. " +
  "Le changement sera effectif une fois les deux liens validés.";
const EMAIL_CHANGE_DURATION = 10000;
// La place des messages d'erreur, sous la dernière ligne de champs, sert déjà de marge
const FORM_CARD_STYLE = "padding-bottom: 0.5rem";

const user = useUserStore();
const auth = useAuthStore();
const message = useAppMessage();
const route = useRoute();
const router = useRouter();

const accountFormRef = useTemplateRef<HFormInst>("accountFormRef");
const passwordFormRef = useTemplateRef<HFormInst>("passwordFormRef");

const saving = useLoader();
const account = reactive({
  username: "",
  firstName: "",
  lastName: "",
  email: "",
});
const passwords = reactive({
  password: "",
  newPassword: "",
  newPasswordConfirmation: "",
});

const accountRules: FormRules = {
  username: usernameRule,
  email: emailRule,
};

// Les champs mot de passe sont facultatifs : ils ne sont validés que si l'un d'eux est rempli
const wantsPasswordChange = computed(() => Object.values(passwords).some(value => value !== ""));
const passwordRules = computed((): FormRules => {
  if (!wantsPasswordChange.value) {
    return {};
  }

  return {
    password: currentPasswordRule,
    newPassword: passwordRule,
    newPasswordConfirmation: passwordConfirmationRule(() => passwords.newPassword),
  };
});

const showDeleteModal = ref(false);

const pendingEmail = computed(() => user.infos.me?.pendingEmail ?? null);
// Numéro du pseudo enregistré ("#0421"), recalculé par la base quand le pseudo change
const userTag = computed(() => formatUserTag(user.infos.me?.tag));

function resetAccountForm() {
  const me = user.infos.me;

  account.username = me?.username ?? "";
  account.firstName = me?.firstName ?? "";
  account.lastName = me?.lastName ?? "";
  account.email = me?.email ?? "";
}

// Le formulaire suit le profil du store : il est rempli dès que le profil est chargé
// (accès direct à /account) et remis à jour après chaque sauvegarde
watch(() => user.infos.me, resetAccountForm, { immediate: true });

function isProfileChanged() {
  const me = user.infos.me;

  return (
    account.username !== (me?.username ?? "") ||
    account.firstName !== (me?.firstName ?? "") ||
    account.lastName !== (me?.lastName ?? "")
  );
}

async function isValid(form: HFormInst | null) {
  try {
    await form?.validate();
    return true;
  } catch {
    return false;
  }
}

function isEmailChanged() {
  return account.email !== (user.infos.me?.email ?? "");
}

const hasChanges = computed(
  () => isProfileChanged() || isEmailChanged() || wantsPasswordChange.value
);

function handleCancel() {
  resetAccountForm();
  accountFormRef.value?.restoreValidation();
  passwordFormRef.value?.reset();
}

// Valide les deux formulaires, pour que chacun affiche ses erreurs
async function areFormsValid() {
  const accountValid = await isValid(accountFormRef.value);
  const passwordValid = !wantsPasswordChange.value || (await isValid(passwordFormRef.value));

  return accountValid && passwordValid;
}

async function saveAccount() {
  const profileChanged = isProfileChanged();
  // Lu avant d'enregistrer le profil, qui remet le formulaire à l'état du compte
  const newEmail = isEmailChanged() ? account.email : null;
  let saved = false;

  if (profileChanged) {
    saved =
      (await auth.updateProfile({
        username: account.username,
        firstName: account.firstName,
        lastName: account.lastName,
      })) || saved;
  }

  if (wantsPasswordChange.value) {
    if (await auth.updatePassword(passwords.password, passwords.newPassword)) {
      saved = true;
      passwordFormRef.value?.reset();
    }
  }

  if (newEmail && (await auth.updateEmail(newEmail))) {
    message.info(EMAIL_CHANGE_TEXT, { duration: EMAIL_CHANGE_DURATION });
  }

  if (saved) {
    message.success("Modifications enregistrées");
  }
}

async function handleSubmit() {
  if (!saving.loading && user.infos.me && (await areFormsValid())) {
    await saving.run(saveAccount);
  }
}

onMounted(() => {
  // Retour du premier lien de changement d'email : GoTrue ajoute un message dans le hash de l'URL
  const params = new URLSearchParams(route.hash.replace(/^#/, ""));

  if (params.has("message")) {
    message.info("Premier lien validé : confirmez maintenant celui envoyé à l'autre adresse", {
      duration: EMAIL_CHANGE_DURATION,
    });
    router.replace({ hash: "" });
  }
});
</script>

<template>
  <main class="account-view">
    <h-theme-provider class="identity" tag="section" theme="dark">
      <app-ring :loading="saving.loading" class="ring">
        <icon-user-filled />
      </app-ring>
      <div class="who">
        <h-h1 class="username">
          {{ user.infos.me?.username }}
          <span class="tag">{{ userTag }}</span>
        </h-h1>
        <h-p class="page-name">Mon compte</h-p>
      </div>
    </h-theme-provider>
    <div class="groups">
      <h-alert v-if="pendingEmail" type="warning">
        <template #header>Changement d'adresse email en attente</template>
        <template #default>
          <strong class="pending-email">{{ pendingEmail }}</strong>
          deviendra votre adresse une fois validés les liens de confirmation envoyés à votre adresse
          actuelle et à la nouvelle.
        </template>
      </h-alert>
      <section>
        <h-h2 class="group-title">Informations</h-h2>
        <h-card :content-style="FORM_CARD_STYLE">
          <h-form ref="accountFormRef" :model="account" :rules="accountRules">
            <h-grid :x-gap="20" :y-gap="4" cols="1 520:2">
              <h-form-item-gi label="Pseudo" path="username">
                <h-input
                  v-model:value="account.username"
                  :input-props="{ autocomplete: 'username' }"
                  :maxlength="USERNAME_MAX_LENGTH"
                  placeholder="">
                  <template v-if="userTag" #suffix>
                    <h-tooltip>
                      <template #trigger>
                        <span>{{ userTag }}</span>
                      </template>
                      Numéro qui vous distingue des membres ayant le même pseudo
                    </h-tooltip>
                  </template>
                </h-input>
              </h-form-item-gi>
              <h-form-item-gi label="Email" path="email">
                <h-input
                  v-model:value="account.email"
                  :input-props="{ type: 'email', autocomplete: 'email' }"
                  placeholder="" />
              </h-form-item-gi>
              <h-form-item-gi label="Prénom" path="firstName">
                <h-input
                  v-model:value="account.firstName"
                  :input-props="{ autocomplete: 'given-name' }"
                  placeholder="" />
              </h-form-item-gi>
              <h-form-item-gi label="Nom" path="lastName">
                <h-input
                  v-model:value="account.lastName"
                  :input-props="{ autocomplete: 'family-name' }"
                  placeholder="" />
              </h-form-item-gi>
            </h-grid>
          </h-form>
        </h-card>
      </section>
      <section>
        <h-h2 class="group-title">Sécurité</h-h2>
        <h-card :content-style="FORM_CARD_STYLE">
          <h-form ref="passwordFormRef" :model="passwords" :rules="passwordRules">
            <h-grid :x-gap="20" :y-gap="4" cols="1 520:2">
              <h-form-item-gi :span="2" label="Mot de passe actuel" path="password">
                <h-input
                  v-model:value="passwords.password"
                  :input-props="{ autocomplete: 'current-password' }"
                  show-password-on="click"
                  type="password"
                  placeholder="" />
              </h-form-item-gi>
              <h-form-item-gi label="Nouveau mot de passe" path="newPassword">
                <h-input
                  v-model:value="passwords.newPassword"
                  :input-props="{ autocomplete: 'new-password' }"
                  show-password-on="click"
                  type="password"
                  :disabled="!passwords.password"
                  placeholder="" />
              </h-form-item-gi>
              <h-form-item-gi
                label="Confirmer le nouveau mot de passe"
                path="newPasswordConfirmation">
                <h-input
                  v-model:value="passwords.newPasswordConfirmation"
                  :input-props="{ autocomplete: 'new-password' }"
                  show-password-on="click"
                  type="password"
                  :disabled="!passwords.password"
                  placeholder="" />
              </h-form-item-gi>
            </h-grid>
          </h-form>
        </h-card>
      </section>
      <section>
        <h-h2 class="group-title">Supprimer mon compte</h-h2>
        <h-card>
          <h-flex :size="[24, 18]" justify="space-between" wrap>
            <h-p class="consequences" depth="3">
              Votre compte, votre profil et vos paramètres sont supprimés définitivement.
            </h-p>
            <h-button ghost type="error" @click="showDeleteModal = true">
              <template #icon>
                <icon-trash />
              </template>
              Supprimer mon compte
            </h-button>
          </h-flex>
        </h-card>
      </section>
    </div>
    <transition name="save-bar">
      <glass-panel v-if="hasChanges" class="save-bar" role="status" thickness="thick">
        <h-flex>
          <span class="state">Modifications non enregistrées</span>
          <h-button :disabled="saving.loading" secondary @click="handleCancel()">Annuler</h-button>
          <h-button :loading="saving.loading" type="primary" @click="handleSubmit()">
            Enregistrer
          </h-button>
        </h-flex>
      </glass-panel>
    </transition>
    <delete-account-modal v-model:show="showDeleteModal" />
  </main>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.account-view {
  display: grid;
  grid-template-columns: minmax(0, 38fr) minmax(0, 62fr);
  min-height: 100dvh;

  .identity {
    position: sticky;
    top: 0;
    height: 100dvh;
    overflow: hidden;
    background: v-bind("themeVars.brandDeepColor");
  }

  .ring {
    --ring-size: min(28vw, 50dvh);

    position: absolute;
    top: 41dvh;
    left: 50%;
    translate: -50% -50%;
  }

  .who {
    position: absolute;
    top: calc(41dvh + min(14vw, 25dvh) + 1.875rem);
    right: 0;
    left: 0;
    padding: 0 1.75rem;
    text-align: center;
  }

  .username {
    font-size: clamp(1.875rem, 3.2vw, 3rem);
    overflow-wrap: anywhere;
  }

  .tag {
    font-weight: 400;
    opacity: 0.8;
  }

  .page-name {
    margin-top: 0.5rem;
    font-size: 1.125rem;
  }

  .groups {
    display: flex;
    flex-direction: column;
    gap: 2.25rem;
    width: 100%;
    max-width: 61.25rem;
    // Le bas laisse la place à la barre d'enregistrement
    padding: 7rem v-bind("themeVars.pageMargin");
  }

  .group-title {
    margin-bottom: 0.875rem;
  }

  .consequences {
    max-width: 26em;
  }

  .pending-email {
    overflow-wrap: anywhere;
  }

  .save-bar {
    position: fixed;
    right: v-bind("themeVars.pageMargin");
    bottom: 1.5rem;
    z-index: 30;
    padding: 0.5rem 0.5rem 0.5rem 1.625rem;
    border-radius: 2.125rem;
    font-weight: 600;
    box-shadow: v-bind("themeVars.boxShadow2");
  }

  .state {
    margin-right: 0.625rem;
  }

  .save-bar-enter-active,
  .save-bar-leave-active {
    transition:
      opacity 0.4s v-bind("themeVars.cubicBezierEaseOut"),
      translate 0.5s v-bind("themeVars.cubicBezierEaseOut");
  }

  .save-bar-enter-from,
  .save-bar-leave-to {
    opacity: 0;
    translate: 0 3.75rem;
  }

  @media (max-width: variables.$sn-tablet) {
    display: block;

    .identity {
      position: relative;
      height: 20.625rem;
    }

    .ring {
      --ring-size: 11.875rem;

      top: 9.875rem;
    }

    .who {
      top: 16.5rem;
    }

    .username {
      font-size: 1.875rem;
    }

    .page-name {
      display: none;
    }

    .groups {
      margin: 0 auto;
      padding-top: 2rem;
    }
  }

  @media (max-width: variables.$sn-phone) {
    .ring {
      --ring-size: 11rem;

      top: 11.125rem;
    }

    .identity {
      height: 21.75rem;
    }

    .who {
      top: 17.25rem;
    }

    .groups {
      gap: 1.875rem;
      padding-right: 0.875rem;
      padding-left: 0.875rem;
    }

    .group-title {
      padding: 0 0.5rem;
    }

    .save-bar {
      right: 0.75rem;
      bottom: 0.75rem;
      left: 0.75rem;
      padding-left: 1.25rem;

      .n-button {
        padding: 0 1rem;
      }
    }

    .state {
      flex: 1;
      margin: 0;
      font-size: 0.9375rem;
      line-height: 1.25;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .save-bar-enter-active,
    .save-bar-leave-active {
      transition: none;
    }
  }
}
</style>
