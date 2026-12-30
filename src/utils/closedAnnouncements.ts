const STORAGE_KEY = "closed-announcements";

/** Texte des annonces fermées sur ce navigateur, par identifiant : une annonce réécrite revient */
export type ClosedAnnouncements = Record<string, string>;

export function readClosedAnnouncements(): ClosedAnnouncements {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    // Stockage indisponible ou illisible : les annonces reviennent
    return {};
  }
}

export function writeClosedAnnouncements(closed: ClosedAnnouncements) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(closed));
  } catch {
    // Pas de persistance locale possible, l'annonce reste fermée pour la session
  }
}
