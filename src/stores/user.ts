import { defineStore } from "pinia";
import { ref } from "vue";
import { readLocalTheme } from "@/utils/localTheme";
import type { Permission } from "@/types/Permission";
import type { UserSettingsType, UserType } from "@/types/User";

export const useUserStore = defineStore("user", () => {
  const infos = ref({
    connected: false,
    me: null as UserType | null,
    permissions: [] as Permission[],
  });
  // Valeur locale au démarrage, remplacée par celle de la base à la connexion (stores/settings.ts)
  const settings = ref<UserSettingsType>({
    theme: readLocalTheme(),
  });

  // Ne sert qu'à l'affichage : la base vérifie elle-même chaque lecture et chaque écriture
  function can(permission: Permission) {
    return infos.value.permissions.includes(permission);
  }

  return {
    infos,
    settings,
    can,
  };
});
