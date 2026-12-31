import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/models/SiteSettings";
import { waitInTime } from "@/utils/loadTimeout";
import { toSiteSettingsRow } from "@/utils/siteSettingsDraft";
import { type SiteSettingsRow, toSiteSettings } from "@/utils/siteSettingsRow";
import { supabase } from "@/utils/supabaseClient";

// Réglages du site, les mêmes pour tous les visiteurs. Ceux du membre connecté : stores/settings.ts
export const useSiteSettingsStore = defineStore("siteSettings", () => {
  const message = useAppMessage();

  const settings = ref<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const failed = ref(false);
  const isReady = ref(false);

  async function readSettings() {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .single<SiteSettingsRow>();

    failed.value = !!error;
    if (error) {
      console.warn("Réglages du site", error);
    } else {
      settings.value = toSiteSettings(data);
    }
  }

  async function load() {
    if (!(await waitInTime(readSettings()))) {
      failed.value = true;
    }
    isReady.value = true;
  }

  const firstLoad = load();

  function whenReady() {
    return firstLoad;
  }

  // single() : sans le droit, la base ne modifie aucune ligne et ne renvoie pas d'erreur
  async function save(draft: SiteSettings) {
    const { data, error } = await supabase
      .from("site_settings")
      .update(toSiteSettingsRow(draft))
      .eq("id", true)
      .select()
      .single<SiteSettingsRow>();

    if (error) {
      message.error("Impossible d'enregistrer les réglages");
      return false;
    }

    settings.value = toSiteSettings(data);
    message.success("Réglages enregistrés");
    return true;
  }

  return {
    settings,
    failed,
    isReady,
    whenReady,
    load,
    save,
  };
});
