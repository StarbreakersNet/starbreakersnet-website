export interface AppItem {
  id: string;
  name: string;
  /** Lettre de l'icône provisoire, en attendant la vraie icône de l'app */
  initial: string;
  description: string;
  actionLabel: string;
  /** Page du site, ou lien externe */
  routeName?: string;
  externalLink?: string;
  /** Couleur de la tuile, et sa version éclairée en haut à gauche */
  color: string;
  highlight: string;
}

export const APP_ITEMS: AppItem[] = [
  {
    id: "buroh",
    name: "Buroh",
    initial: "B",
    description: "Votre bureau personnel, avec vos widgets.",
    actionLabel: "Ouvrir Buroh",
    routeName: "buroh",
    color: "#0f6b57",
    highlight: "#2fa98b",
  },
  {
    id: "discord",
    name: "Discord",
    initial: "D",
    description: "Le salon de la famille. Passez quand vous voulez.",
    actionLabel: "Ouvrir Discord",
    routeName: "discord",
    color: "#4650cf",
    highlight: "#6d78fa",
  },
  {
    id: "github",
    name: "GitHub",
    initial: "G",
    description: "Les projets des Starbreakers, code compris.",
    actionLabel: "Ouvrir GitHub",
    externalLink: "https://github.com/StarbreakersNet",
    color: "#24292f",
    highlight: "#4a535e",
  },
  {
    id: "youtube",
    name: "Le Zap",
    initial: "Z",
    description: "Nos vidéos, à regarder directement ici.",
    actionLabel: "Lancer Le Zap",
    routeName: "youtube",
    color: "#b0101a",
    highlight: "#ee3a3f",
  },
  {
    id: "baskul",
    name: "Baskul",
    initial: "B",
    description: "Un seul clavier et une seule souris pour tous vos ordinateurs.",
    actionLabel: "Ouvrir Baskul",
    externalLink: "https://baskul.starbreakers.net",
    color: "#8a4a08",
    highlight: "#cf7f1e",
  },
  {
    id: "metrx",
    name: "Metrx",
    initial: "M",
    description: "Tout ce qui se passe dans votre ordinateur, en un coup d'œil.",
    actionLabel: "Ouvrir Metrx",
    externalLink: "https://github.com/StarbreakersNet/metrx-hardware-monitor",
    color: "#0b5a86",
    highlight: "#2a93c9",
  },
  {
    id: "miroar",
    name: "Miroar",
    initial: "M",
    description: "L'écran de votre PC sur votre Mac, presque sans délai.",
    actionLabel: "Ouvrir Miroar",
    externalLink: "https://miroar.starbreakers.net",
    color: "#65389b",
    highlight: "#9a67d6",
  },
];
