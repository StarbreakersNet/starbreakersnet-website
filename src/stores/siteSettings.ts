import { defineStore } from "pinia";
import { ref } from "vue";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/models/SiteSettings";
import { LOAD_TIMEOUT } from "@/utils/loadTimeout";
import { type SiteSettingsRow, toSiteSettings } from "@/utils/siteSettingsRow";
import { supabase } from "@/utils/supabaseClient";

// Réglages du site, les mêmes pour tous les visiteurs. Ceux du membre connecté : stores/settings.ts
export const useSiteSettingsStore = defineStore("siteSettings", () => {
  const settings = ref<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const isReady = ref(false);

  async function load() {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .abortSignal(AbortSignal.timeout(LOAD_TIMEOUT))
      .single<SiteSettingsRow>();

    if (error) {
      console.warn("Réglages du site", error);
    } else {
      settings.value = toSiteSettings(data);
    }
    isReady.value = true;
  }

  const firstLoad = load();

  function whenReady() {
    return firstLoad;
  }

  return {
    settings,
    isReady,
    whenReady,
  };
});
