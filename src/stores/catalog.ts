import { defineStore } from "pinia";
import { ref } from "vue";
import { type AppItem, BUILT_IN_APPS } from "@/models/AppItem";
import { BRAND_SLIDE, type SlideItem } from "@/models/SlideItem";
import { type AppRow, toApp } from "@/utils/appRow";
import { type SlideRow, toSlide } from "@/utils/slideRow";
import { supabase } from "@/utils/supabaseClient";

// Au-delà, l'accueil s'affiche sans attendre la base
const LOAD_TIMEOUT = 5000;

// Ce que l'accueil propose
export const useCatalogStore = defineStore("catalog", () => {
  const apps = ref<AppItem[]>(BUILT_IN_APPS);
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

  async function loadApps() {
    const { data, error } = await supabase
      .from("apps")
      .select("*")
      .eq("published", true)
      .order("position")
      .abortSignal(AbortSignal.timeout(LOAD_TIMEOUT))
      .overrideTypes<AppRow[]>();

    if (error) {
      console.warn("Apps du menu", error);
    } else {
      apps.value = data.length ? data.map(toApp) : BUILT_IN_APPS;
    }
  }

  async function load() {
    await Promise.all([loadSlides(), loadApps()]);
    isReady.value = true;
  }

  const firstLoad = load();

  function whenReady() {
    return firstLoad;
  }

  /** Une app du site garde son nom et son icône sur sa page, même retirée du menu */
  function findApp(id: string) {
    return [...apps.value, ...BUILT_IN_APPS].find(app => app.id === id);
  }

  return {
    apps,
    slides,
    isReady,
    whenReady,
    loadSlides,
    loadApps,
    findApp,
  };
});
