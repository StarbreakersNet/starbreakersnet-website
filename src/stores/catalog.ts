import { defineStore } from "pinia";
import { ref } from "vue";
import { APP_ITEMS, type AppItem } from "@/models/AppItem";
import { BRAND_SLIDE, type SlideItem } from "@/models/SlideItem";
import { type SlideRow, toSlide } from "@/utils/slideRow";
import { supabase } from "@/utils/supabaseClient";

// Au-delà, l'accueil s'affiche sans attendre la base
const LOAD_TIMEOUT = 5000;

// Ce que l'accueil propose
export const useCatalogStore = defineStore("catalog", () => {
  const apps = ref<AppItem[]>(APP_ITEMS);
  const slides = ref<SlideItem[]>([BRAND_SLIDE]);
  const isReady = ref(false);

  async function loadSlides() {
    const { data, error } = await supabase
      .from("slides")
      .select("*")
      .eq("published", true)
      .order("position")
      .abortSignal(AbortSignal.timeout(LOAD_TIMEOUT))
      .overrideTypes<SlideRow[]>();

    if (error) {
      console.warn("Diapos de l'accueil", error);
    } else {
      slides.value = data.length ? data.map(toSlide) : [BRAND_SLIDE];
    }
  }

  async function load() {
    await loadSlides();
    isReady.value = true;
  }

  const firstLoad = load();

  function whenReady() {
    return firstLoad;
  }

  function findApp(id: string) {
    return apps.value.find(app => app.id === id);
  }

  return {
    apps,
    slides,
    isReady,
    whenReady,
    loadSlides,
    findApp,
  };
});
