const STORAGE_KEY = "site-opened";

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

export function getSplashTime() {
  const time = document.querySelector("#splash .ring")?.getAnimations()[0]?.currentTime;

  return typeof time === "number" ? time / 1000 : 0;
}

export function removeSplash() {
  document.querySelector("#splash")?.remove();
}
