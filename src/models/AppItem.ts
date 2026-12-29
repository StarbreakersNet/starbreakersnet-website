export interface AppItem {
  id: string;
  name: string;
  description: string;
  actionLabel: string;
  /** Page du site, ou lien externe */
  routeName: string | null;
  externalLink: string | null;
  /** Couleur de la tuile, et sa version éclairée en haut à gauche */
  color: string;
  highlight: string;
  /** SVG envoyé depuis /admin, ou null pour le fichier du site, public/apps/<id>.svg */
  icon: string | null;
}

/** Apps du site lui-même, seules affichées quand la base ne répond pas */
export const BUILT_IN_APPS: AppItem[] = [
  {
    id: "buroh",
    name: "Buroh",
    description: "Votre bureau personnel, avec vos widgets.",
    actionLabel: "Ouvrir Buroh",
    routeName: "buroh",
    externalLink: null,
    color: "#0f6b57",
    highlight: "#2fa98b",
    icon: null,
  },
  {
    id: "discord",
    name: "Discord",
    description: "Le salon de la famille. Passez quand vous voulez.",
    actionLabel: "Ouvrir Discord",
    routeName: "discord",
    externalLink: null,
    color: "#4650cf",
    highlight: "#6d78fa",
    icon: null,
  },
  {
    id: "youtube",
    name: "Le Zap",
    description: "Nos vidéos, à regarder directement ici.",
    actionLabel: "Lancer Le Zap",
    routeName: "youtube",
    externalLink: null,
    color: "#b0101a",
    highlight: "#ee3a3f",
    icon: null,
  },
];
