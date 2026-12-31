import { defineStore } from "pinia";
import { isUnreachable } from "@/utils/loadTimeout";
import { supabase } from "@/utils/supabaseClient";
import { writeLocalTheme } from "@/utils/localTheme";
import { useAppMessage } from "@/composables/useAppMessage";
import { useUserStore } from "@/stores/user";
import type { ThemeType } from "@/types/User";

// Paramètres utilisateur (table public.user_settings) : la valeur en base l'emporte à la connexion,
// la copie locale sert aux visiteurs et au premier affichage.
export const useSettingsStore = defineStore("settings", () => {
  const user = useUserStore();
  const message = useAppMessage();

  function applyTheme(theme: ThemeType) {
    user.settings.theme = theme;
    writeLocalTheme(theme);
  }

  /** Renvoie false si la base ne répond pas */
  async function load(userId: string, signal: AbortSignal) {
    const { data, error, status } = await supabase
      .from("user_settings")
      .select("theme")
      .eq("user_id", userId)
      .abortSignal(signal)
      .maybeSingle();

    // En cas d'erreur, on garde simplement la valeur locale
    if (!error && data) {
      applyTheme(data.theme);
    }

    return !isUnreachable(status);
  }

  async function setTheme(theme: ThemeType) {
    applyTheme(theme);

    const userId = user.infos.me?.id;

    if (userId) {
      const { error } = await supabase
        .from("user_settings")
        .update({ theme })
        .eq("user_id", userId);

      if (error) {
        message.error("Impossible d'enregistrer le thème sur votre compte");
      }
    }
  }

  function toggleTheme() {
    return setTheme(user.settings.theme === "dark" ? "light" : "dark");
  }

  return {
    load,
    setTheme,
    toggleTheme,
  };
});
