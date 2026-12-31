import type { MessageReactive } from "naive-ui";
import { defineStore } from "pinia";
import { ref } from "vue";
import {
  type AuthChangeEvent,
  isAuthRetryableFetchError,
  type Session,
  type User,
} from "@supabase/supabase-js";
import { supabase } from "@/utils/supabaseClient";
import { getAuthErrorMessage } from "@/utils/authErrors";
import { isUnreachable, LOAD_TIMEOUT } from "@/utils/loadTimeout";
import { APP_LOCALE } from "@/utils/locale";
import { useAppMessage } from "@/composables/useAppMessage";
import { useUserStore } from "@/stores/user";
import { useSettingsStore } from "@/stores/settings";
import { useMyGalleryStore } from "@/stores/myGallery";
import { useWidgetsStore } from "@/stores/widgets";
import type { Permission } from "@/types/Permission";
import type { UserType } from "@/types/User";

type ProfileUpdate = Pick<UserType, "username" | "firstName" | "lastName">;

// Résultat de la connexion : "unconfirmed" permet de proposer le renvoi du mail de confirmation
export type LoginResult = "ok" | "unconfirmed" | "error";

// Code de PostgREST quand la ligne demandée n'existe pas
const NO_ROW_CODE = "PGRST116";
// Délai avant un nouvel essai quand le compte ne répond pas, doublé à chaque échec
const RETRY_DELAY = 2000;
const MAX_RETRY_DELAY = 30000;
const LOST_SESSION_TEXT = "Votre session a pris fin, reconnectez-vous pour continuer";

export const useAuthStore = defineStore("auth", () => {
  const user = useUserStore();
  const settings = useSettingsStore();
  const widgets = useWidgetsStore();
  const myGallery = useMyGalleryStore();
  const message = useAppMessage();

  // Passe à true quand on sait s'il y a une session (et que le profil est chargé s'il y en a une)
  const isReady = ref(false);
  let resolveReady!: () => void;
  const readyPromise = new Promise<void>(resolve => {
    resolveReady = resolve;
  });

  function whenReady() {
    return readyPromise;
  }

  // Vrai quand l'utilisateur arrive par le lien de réinitialisation du mot de passe
  const passwordRecovery = ref(false);

  let pendingLoad: { id: string; promise: Promise<void> } | null = null;

  // Compte à afficher : une réponse arrivée après la déconnexion ne doit pas le ramener
  let expectedId: string | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let retryDelay = RETRY_DELAY;
  let unreachableMessage: MessageReactive | null = null;

  function showUnreachable(text: string) {
    unreachableMessage ??= message.error(text, { duration: 0 });
  }

  function stopRetrying() {
    clearTimeout(retryTimer);
    retryDelay = RETRY_DELAY;
    unreachableMessage?.destroy();
    unreachableMessage = null;
  }

  function retryLater(authUser: User) {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => loadUser(authUser, true), retryDelay);
    retryDelay = Math.min(retryDelay * 2, MAX_RETRY_DELAY);
    showUnreachable(
      "Votre compte ne répond pas. Vous restez connecté : il se chargera dès que possible"
    );
  }

  function clearUser() {
    pendingLoad = null;
    expectedId = null;
    stopRetrying();
    passwordRecovery.value = false;
    user.infos.connected = false;
    user.infos.me = null;
    user.infos.permissions = [];
    widgets.unload();
  }

  // Le jeton d'un compte supprimé depuis un autre appareil reste accepté par la base jusqu'à son
  // expiration, une heure au plus : seul GoTrue sait que le compte n'existe plus
  async function isAccountGone() {
    const { data, error } = await supabase.auth.getUser();

    return !data.user && !!error && !isAuthRetryableFetchError(error);
  }

  async function endLostSession() {
    await supabase.auth.signOut({ scope: "local" });
    await widgets.deleteLocalFile();
    clearUser();
    message.warning(LOST_SESSION_TEXT);
  }

  // Droits du back office, null si la base ne répond pas. En cas d'erreur, le membre garde un site qui
  // marche, sans le back office
  async function fetchPermissions(signal: AbortSignal) {
    const { data, error, status } = await supabase.rpc("my_permissions").abortSignal(signal);

    if (error) {
      console.warn("Droits du back office", error);
    }

    return isUnreachable(status) ? null : ((data ?? []) as Permission[]);
  }

  async function fetchUser(authUser: User) {
    const signal = AbortSignal.timeout(LOAD_TIMEOUT);
    const [{ data: profile, error, status }, permissions, hasSettings, hasWidgets] =
      await Promise.all([
        supabase.from("profiles").select("*").eq("id", authUser.id).abortSignal(signal).single(),
        fetchPermissions(signal),
        settings.load(authUser.id, signal),
        widgets.load(authUser.id, signal),
      ]);

    if (error?.code === NO_ROW_CODE && (await isAccountGone())) {
      await endLostSession();
    } else if (expectedId === authUser.id) {
      user.infos.connected = true;
      user.infos.permissions = permissions ?? user.infos.permissions;

      if (!error) {
        user.infos.me = toUser(authUser, profile);
      }

      if (isUnreachable(status) || !permissions || !hasSettings || !hasWidgets) {
        retryLater(authUser);
      } else {
        stopRetrying();

        if (error) {
          message.error("Impossible de récupérer les informations du compte");
        }
      }
    }
  }

  function toUser(
    authUser: User,
    profile: {
      username: string;
      // Absent tant que la migration du numéro n'est pas appliquée (front déployé avant Supabase)
      tag?: number | null;
      first_name: string | null;
      last_name: string | null;
    }
  ): UserType {
    return {
      id: authUser.id,
      username: profile.username,
      tag: profile.tag ?? null,
      email: authUser.email ?? null,
      pendingEmail: authUser.new_email ?? null,
      firstName: profile.first_name,
      lastName: profile.last_name,
    };
  }

  // Charge le profil une seule fois par utilisateur, même si plusieurs événements arrivent en même temps
  function loadUser(authUser: User, force = false): Promise<void> {
    if (!force) {
      if (pendingLoad?.id === authUser.id) {
        return pendingLoad.promise;
      }
      if (user.infos.me?.id === authUser.id) {
        return Promise.resolve();
      }
    }

    expectedId = authUser.id;

    const promise = fetchUser(authUser).finally(() => {
      if (pendingLoad?.promise === promise) {
        pendingLoad = null;
      }
    });
    pendingLoad = { id: authUser.id, promise };

    return promise;
  }

  // Email modifié ailleurs (lien de confirmation ouvert dans un autre onglet) : profil à recharger
  function isEmailStale(authUser: User) {
    const me = user.infos.me;

    return (
      !!me &&
      me.id === authUser.id &&
      (me.email !== (authUser.email ?? null) || me.pendingEmail !== (authUser.new_email ?? null))
    );
  }

  function markReady() {
    isReady.value = true;
    resolveReady();
  }

  // Sans session, INITIAL_SESSION arrive aussitôt. Avec un jeton expiré, il attend la réponse de GoTrue
  const sessionTimer = setTimeout(() => {
    showUnreachable(
      "Votre session ne répond pas. Le site s'ouvre sans elle : vous serez reconnecté dès que possible"
    );
    markReady();
  }, LOAD_TIMEOUT);

  async function handleAuthChange(event: AuthChangeEvent, session: Session | null) {
    switch (event) {
      case "INITIAL_SESSION":
        clearTimeout(sessionTimer);
        if (session) {
          await loadUser(session.user);
        } else {
          clearUser();
        }
        markReady();
        break;
      case "SIGNED_IN":
      case "TOKEN_REFRESHED":
        if (session) {
          await loadUser(session.user, isEmailStale(session.user));
        }
        break;
      case "PASSWORD_RECOVERY":
        passwordRecovery.value = true;
        if (session) {
          await loadUser(session.user);
        }
        break;
      case "USER_UPDATED":
        if (session) {
          await loadUser(session.user, true);
        }
        break;
      case "SIGNED_OUT":
        clearUser();
        break;
    }
  }

  // Seule source de vérité pour l'état de connexion. Le callback ne doit pas appeler Supabase
  // directement (risque d'interblocage, cf. doc de onAuthStateChange) : on diffère le traitement.
  supabase.auth.onAuthStateChange((event, session) => {
    setTimeout(() => handleAuthChange(event, session), 0);
  });

  async function login(email: string, password: string): Promise<LoginResult> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      // GoTrue ne renvoie ce code qu'avec le bon mot de passe : il ne révèle pas quels emails existent
      if (error.code === "email_not_confirmed") {
        return "unconfirmed";
      }

      message.error(getAuthErrorMessage(error, "Email ou mot de passe incorrect"));
      return "error";
    }

    await loadUser(data.user);
    message.success("Vous êtes connecté");
    return "ok";
  }

  // Nouveau lien de confirmation d'inscription, si le premier s'est perdu ou a expiré
  async function resendConfirmation(email: string) {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: window.location.origin },
    });

    if (error) {
      message.error(getAuthErrorMessage(error, "Impossible de renvoyer le mail de confirmation"));
      return false;
    }

    return true;
  }

  async function logout() {
    await widgets.savePendingChanges();
    await supabase.auth.signOut();
    clearUser();
  }

  async function register(email: string, password: string, username: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // username et theme : repris par les triggers d'inscription (profil et paramètres).
        // locale : langue des mails envoyés par GoTrue (supabase/templates).
        data: { username, theme: user.settings.theme, locale: APP_LOCALE },
      },
    });

    if (error) {
      message.error(getAuthErrorMessage(error, "Impossible de créer le compte"));
      return false;
    }

    // Confirmation d'email désactivée (autoconfirm en local) : GoTrue renvoie directement une session.
    // Sinon, pas de session : l'utilisateur doit cliquer sur le lien reçu par email. GoTrue répond
    // de la même façon si l'email est déjà inscrit, pour ne pas révéler quels comptes existent.
    if (data.session) {
      await loadUser(data.session.user);
      message.success("Bienvenue ! Votre compte est créé et vous êtes connecté");
    }

    return true;
  }

  async function updateProfile(profile: ProfileUpdate) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return false;
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({
        username: profile.username,
        first_name: profile.firstName || null,
        last_name: profile.lastName || null,
      })
      .eq("id", session.user.id)
      .select()
      .single();

    if (error?.code === NO_ROW_CODE && (await isAccountGone())) {
      await endLostSession();
      return false;
    }

    if (error) {
      message.error("Impossible de mettre à jour le profil");
      return false;
    }

    user.infos.me = toUser(session.user, data);
    return true;
  }

  // Double confirmation active (GOTRUE_MAILER_SECURE_EMAIL_CHANGE_ENABLED par défaut) : le changement
  // n'est effectif qu'une fois les liens envoyés à l'ancienne et à la nouvelle adresse validés.
  async function updateEmail(email: string) {
    const { error } = await supabase.auth.updateUser(
      { email },
      { emailRedirectTo: `${window.location.origin}/account` }
    );

    if (error) {
      message.error(getAuthErrorMessage(error, "Impossible de modifier l'adresse email"));
      return false;
    }

    return true;
  }

  // Vérifie le mot de passe du membre connecté en se reconnectant avec (limites d'essais de GoTrue)
  async function verifyPassword(
    password: string,
    wrongPasswordText = "Mot de passe actuel incorrect"
  ) {
    if (!user.infos.me?.email) {
      return false;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: user.infos.me.email,
      password,
    });

    if (error) {
      const text =
        error.code === "invalid_credentials"
          ? wrongPasswordText
          : getAuthErrorMessage(error, "Impossible de vérifier le mot de passe actuel");
      message.error(text);
      return false;
    }

    return true;
  }

  async function updatePassword(currentPassword: string, newPassword: string) {
    if (!(await verifyPassword(currentPassword))) {
      return false;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      message.error(getAuthErrorMessage(error, "Impossible de modifier le mot de passe"));
      return false;
    }

    return true;
  }

  // Suppression définitive du compte (profil et paramètres compris), après vérification du mot de passe
  async function deleteAccount(password: string) {
    if (!(await verifyPassword(password, "Mot de passe incorrect"))) {
      return false;
    }

    const { data: canDelete, error: checkError } = await supabase.rpc("can_delete_own_account");

    if (!checkError && !canDelete) {
      message.error(
        "Vous êtes le dernier administrateur : nommez-en un autre avant de supprimer votre compte"
      );
      return false;
    }

    // La base supprime le reste avec le compte, mais ne peut pas supprimer des fichiers
    const isCleared = !checkError && (await myGallery.clear());
    const { error } = isCleared
      ? await supabase.rpc("delete_own_account")
      : { error: new Error("Fichiers de la galerie non supprimés") };

    if (error) {
      console.warn("Suppression du compte", checkError ?? error);
      message.error("Impossible de supprimer le compte");
      return false;
    }

    // Le compte n'existe plus côté serveur : on efface seulement la session locale
    await supabase.auth.signOut({ scope: "local" });
    await widgets.deleteLocalFile();
    clearUser();
    message.success("Votre compte a été supprimé");
    return true;
  }

  async function requestPasswordReset(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    // Seules les erreurs qui ne dépendent pas de l'existence du compte sont affichées
    // (réseau, limite de requêtes par IP). Les autres (limite d'envoi par utilisateur,
    // échec SMTP…) révéleraient que l'adresse est inscrite.
    if (error && (isAuthRetryableFetchError(error) || error.code === "over_request_rate_limit")) {
      message.error(getAuthErrorMessage(error, "Impossible d'envoyer l'email"));
      return false;
    }

    if (error) {
      console.warn("resetPasswordForEmail", error);
    }

    return true;
  }

  async function resetPassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      message.error(getAuthErrorMessage(error, "Impossible de modifier le mot de passe"));
      return false;
    }

    passwordRecovery.value = false;
    return true;
  }

  return {
    isReady,
    passwordRecovery,
    whenReady,
    login,
    resendConfirmation,
    logout,
    register,
    updateProfile,
    updateEmail,
    updatePassword,
    deleteAccount,
    requestPasswordReset,
    resetPassword,
  };
});
