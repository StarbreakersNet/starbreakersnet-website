const STORAGE_KEY = "site-opened";

/** Vrai si le site s'est déjà ouvert dans cet onglet */
export function hasOpenedSite() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function rememberSiteOpened() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Stockage refusé par le navigateur : l'ouverture se rejouera
  }
}
