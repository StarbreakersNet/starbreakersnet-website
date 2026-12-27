<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconTrash, IconUserFilled } from "@tabler/icons-vue";
import GlassPanel from "@/components/GlassPanel.vue";
import AppRing from "@/components/AppRing.vue";
import DeleteAccountModal from "@/components/DeleteAccountModal.vue";
import SForm from "@/components/c/sForm.vue";
import SInput from "@/components/c/sInput.vue";
import SAlert from "@/components/c/sAlert.vue";
import SGrid from "@/components/c/sGrid.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SFormItemGi from "@/components/c/sFormItemGi.vue";
import SButton from "@/components/c/sButton.vue";
import SH1 from "@/components/c/sH1.vue";
import SH2 from "@/components/c/sH2.vue";
import SP from "@/components/c/sP.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import STooltip from "@/components/c/sTooltip.vue";
import type { FormRules } from "naive-ui";
import { computed, onMounted, reactive, ref, useTemplateRef, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useLoader } from "@/composables/useLoader";
import { useAppMessage } from "@/composables/useAppMessage";
import { useUserStore } from "@/stores/user";
import { useAuthStore } from "@/stores/auth";
import type { SFormInst } from "@/types/components/c/sForm";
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

const accountFormRef = useTemplateRef<SFormInst>("accountFormRef");
const passwordFormRef = useTemplateRef<SFormInst>("passwordFormRef");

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

async function isValid(form: SFormInst | null) {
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
    <s-theme-provider class="identity" tag="section" theme="dark">
      <app-ring :loading="saving.loading" class="ring">
        <icon-user-filled />
      </app-ring>
      <div class="who">
        <s-h1 class="username">
          {{ user.infos.me?.username }}
          <span class="tag">{{ userTag }}</span>
        </s-h1>
        <s-p class="page-name">Mon compte</s-p>
      </div>
    </s-theme-provider>
    <div class="groups">
      <s-alert v-if="pendingEmail" type="warning">
        <template #header>Changement d'adresse email en attente</template>
        <template #default>
          <strong class="pending-email">{{ pendingEmail }}</strong>
          deviendra votre adresse une fois validés les liens de confirmation envoyés à votre adresse
          actuelle et à la nouvelle.
        </template>
      </s-alert>
      <section>
        <s-h2 class="group-title">Informations</s-h2>
        <s-card :content-style="FORM_CARD_STYLE">
          <s-form ref="accountFormRef" :model="account" :rules="accountRules">
            <s-grid :x-gap="20" :y-gap="4" cols="1 520:2">
              <s-form-item-gi label="Pseudo" path="username">
                <s-input
                  v-model:value="account.username"
                  :input-props="{ autocomplete: 'username' }"
                  :maxlength="USERNAME_MAX_LENGTH"
                  placeholder="">
                  <template v-if="userTag" #suffix>
                    <s-tooltip>
                      <template #trigger>
                        <span>{{ userTag }}</span>
                      </template>
                      Numéro qui vous distingue des membres ayant le même pseudo
                    </s-tooltip>
                  </template>
                </s-input>
              </s-form-item-gi>
              <s-form-item-gi label="Email" path="email">
                <s-input
                  v-model:value="account.email"
                  :input-props="{ type: 'email', autocomplete: 'email' }"
                  placeholder="" />
              </s-form-item-gi>
              <s-form-item-gi label="Prénom" path="firstName">
                <s-input
                  v-model:value="account.firstName"
                  :input-props="{ autocomplete: 'given-name' }"
                  placeholder="" />
              </s-form-item-gi>
              <s-form-item-gi label="Nom" path="lastName">
                <s-input
                  v-model:value="account.lastName"
                  :input-props="{ autocomplete: 'family-name' }"
                  placeholder="" />
              </s-form-item-gi>
            </s-grid>
          </s-form>
        </s-card>
      </section>
      <section>
        <s-h2 class="group-title">Sécurité</s-h2>
        <s-card :content-style="FORM_CARD_STYLE">
          <s-form ref="passwordFormRef" :model="passwords" :rules="passwordRules">
            <s-grid :x-gap="20" :y-gap="4" cols="1 520:2">
              <s-form-item-gi :span="2" label="Mot de passe actuel" path="password">
                <s-input
                  v-model:value="passwords.password"
                  :input-props="{ autocomplete: 'current-password' }"
                  show-password-on="click"
                  type="password"
                  placeholder="" />
              </s-form-item-gi>
              <s-form-item-gi label="Nouveau mot de passe" path="newPassword">
                <s-input
                  v-model:value="passwords.newPassword"
                  :input-props="{ autocomplete: 'new-password' }"
                  show-password-on="click"
                  type="password"
                  :disabled="!passwords.password"
                  placeholder="" />
              </s-form-item-gi>
              <s-form-item-gi
                label="Confirmer le nouveau mot de passe"
                path="newPasswordConfirmation">
                <s-input
                  v-model:value="passwords.newPasswordConfirmation"
                  :input-props="{ autocomplete: 'new-password' }"
                  show-password-on="click"
                  type="password"
                  :disabled="!passwords.password"
                  placeholder="" />
              </s-form-item-gi>
            </s-grid>
          </s-form>
        </s-card>
      </section>
      <section>
        <s-h2 class="group-title">Supprimer mon compte</s-h2>
        <s-card>
          <s-flex :size="[24, 18]" justify="space-between" wrap>
            <s-p class="consequences" depth="3">
              Votre compte, votre profil et vos paramètres sont supprimés définitivement.
            </s-p>
            <s-button ghost type="error" @click="showDeleteModal = true">
              <template #icon>
                <icon-trash />
              </template>
              Supprimer mon compte
            </s-button>
          </s-flex>
        </s-card>
      </section>
    </div>
    <transition name="save-bar">
      <glass-panel v-if="hasChanges" class="save-bar" role="status" thickness="thick">
        <s-flex>
          <span class="state">Modifications non enregistrées</span>
          <s-button :disabled="saving.loading" secondary @click="handleCancel()">Annuler</s-button>
          <s-button :loading="saving.loading" type="primary" @click="handleSubmit()">
            Enregistrer
          </s-button>
        </s-flex>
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
    --ring-size: min(28vw, 50svh);

    position: absolute;
    top: 41svh;
    left: 50%;
    translate: -50% -50%;
  }

  .who {
    position: absolute;
    top: calc(41svh + min(14vw, 25svh) + 1.875rem);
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
    padding: 5rem 0.875rem 0;

    .identity {
      height: auto;
      border-radius: v-bind("themeVars.borderRadiusLarge");
    }

    .ring {
      --ring-size: 11rem;

      top: 7.25rem;
    }

    .who {
      position: relative;
      top: 0;
      padding: 13.375rem 1.75rem 2.25rem;
    }

    .groups {
      gap: 1.875rem;
      padding-right: 0;
      padding-left: 0;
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
