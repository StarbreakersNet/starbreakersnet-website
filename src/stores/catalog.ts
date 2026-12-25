import { defineStore } from "pinia";
import { ref } from "vue";
import { APP_ITEMS, type AppItem } from "@/models/AppItem";

// Ce que l'accueil propose. Tout vient de models/ pour l'instant ; ce store sera le seul fichier à
// changer quand ces listes viendront de la base.
export const useCatalogStore = defineStore("catalog", () => {
  const apps = ref<AppItem[]>(APP_ITEMS);

  function findApp(id: string) {
    return apps.value.find(app => app.id === id);
  }

  return {
    apps,
    findApp,
  };
});
