/** Pages du site qu'une app du menu peut ouvrir, alignées avec la table apps (supabase/migrations) */
export const APP_PAGES = [
  { value: "buroh", label: "Buroh" },
  { value: "discord", label: "Discord" },
  { value: "youtube", label: "Le Zap" },
  { value: "events", label: "Les événements" },
  { value: "gallery", label: "La galerie" },
  { value: "tournaments", label: "Les tournois" },
  { value: "charter", label: "La charte graphique" },
];

/** Apps dont l'icône est dans public/apps/, alignées avec la table apps (supabase/migrations) */
export const APPS_WITH_FILE = [
  "buroh",
  "discord",
  "github",
  "youtube",
  "baskul",
  "metrx",
  "miroar",
  "events",
  "gallery",
  "tournaments",
];
