export interface BrandColor {
  name: string;
  /** Variable du thème de Naive UI */
  variable: string;
  hex: string;
  description: string;
}

export const BRAND_COLORS: BrandColor[] = [
  {
    name: "Primaire",
    variable: "--brand-primary-color",
    hex: "#610505",
    description: "Fond du logo, bouton principal en thème clair",
  },
  {
    name: "Accent",
    variable: "--brand-accent-color",
    hex: "#fcee00",
    description: "Bouton principal en thème sombre, anneau",
  },
  {
    name: "Primaire profond",
    variable: "--brand-deep-color",
    hex: "#4c0404",
    description: "Aplat des écrans Starbreakers, texte sur le jaune",
  },
  {
    name: "Encre",
    variable: "--brand-ink-color",
    hex: "#2a0a0b",
    description: "Textes sur fond clair",
  },
];

export interface ColorRole {
  name: string;
  variable: string;
  description: string;
}

export const COLOR_ROLES: ColorRole[] = [
  {
    name: "Fond de page",
    variable: "--body-color",
    description: "Derrière les listes et les formulaires",
  },
  { name: "Surface", variable: "--card-color", description: "Groupes de champs, cartes" },
  { name: "Texte", variable: "--text-color-1", description: "Titres et textes" },
  {
    name: "Texte secondaire",
    variable: "--text-color-3",
    description: "Aides, dates, légendes",
  },
  {
    name: "Action principale",
    variable: "--primary-color",
    description: "Un seul bouton par écran",
  },
  {
    name: "Texte sur l'action",
    variable: "--base-color",
    description: "Libellé et icône du bouton principal",
  },
  {
    name: "Contrôle",
    variable: "--button-color-2",
    description: "Bouton secondaire, tuile d'une liste",
  },
  {
    name: "Bordure de champ",
    variable: "--border-color",
    description: "Au moins 3:1 avec le fond",
  },
  { name: "Contour du focus", variable: "--text-color-base", description: "3 px, décalé de 3 px" },
];

/** Couples à vérifier : un texte se lit à partir de 4,5:1 */
export const TEXT_COLORS = [
  { name: "Blanc", hex: "#ffffff" },
  { name: "Accent", hex: "#fcee00" },
  { name: "Secondaire sombre", hex: "#e3c9c5" },
  { name: "Encre", hex: "#2a0a0b" },
  { name: "Primaire", hex: "#610505" },
  { name: "Secondaire clair", hex: "#6b4546" },
];

export const BACKGROUND_COLORS = [
  { name: "Primaire", hex: "#610505" },
  { name: "Primaire profond", hex: "#4c0404" },
  { name: "Fond sombre", hex: "#3a0303" },
  { name: "Fond clair", hex: "#f8ece8" },
  { name: "Blanc", hex: "#ffffff" },
  { name: "Accent", hex: "#fcee00" },
];
