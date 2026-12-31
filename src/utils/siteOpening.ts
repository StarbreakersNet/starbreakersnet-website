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
  const animations = document.querySelector("#splash svg")?.getAnimations({ subtree: true }) ?? [];

  // Le temps d'une animation finie n'avance plus : seule la plus avancée donne l'heure
  return Math.max(0, ...animations.map(({ currentTime }) => Number(currentTime))) / 1000;
}

export function removeSplash() {
  document.querySelector("#splash")?.remove();
}
