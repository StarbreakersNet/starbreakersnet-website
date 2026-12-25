import { defineStore } from "pinia";
import { ref, shallowRef } from "vue";
import { APP_ITEMS, type AppItem } from "@/models/AppItem";
import { SLIDE_ITEMS, type SlideItem } from "@/models/SlideItem";

// Ce que l'accueil propose. Tout vient de models/ pour l'instant ; ce store sera le seul fichier à
// changer quand ces listes viendront de la base.
export const useCatalogStore = defineStore("catalog", () => {
  const apps = ref<AppItem[]>(APP_ITEMS);
  // shallowRef : les icônes des boutons sont des composants, à ne pas rendre réactifs
  const slides = shallowRef<SlideItem[]>(SLIDE_ITEMS);

  function findApp(id: string) {
    return apps.value.find(app => app.id === id);
  }

  return {
    apps,
    slides,
    findApp,
  };
});
