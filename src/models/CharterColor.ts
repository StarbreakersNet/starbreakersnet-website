import type { ThemeColors } from "@/assets/themes/naive.common";

export interface BrandColor {
  name: string;
  /** Clé du thème de Naive UI */
  key: "brandPrimaryColor" | "brandAccentColor" | "brandDeepColor" | "brandInkColor";
  description: string;
}

export const BRAND_COLORS: BrandColor[] = [
  {
    name: "Primaire",
    key: "brandPrimaryColor",
    description: "Fond du logo, bouton principal en thème clair",
  },
  {
    name: "Accent",
    key: "brandAccentColor",
    description: "Bouton principal en thème sombre, anneau",
  },
  {
    name: "Primaire profond",
    key: "brandDeepColor",
    description: "Fond du site en thème sombre et des écrans Starbreakers, texte sur le jaune",
  },
  {
    name: "Encre",
    key: "brandInkColor",
    description: "Textes sur fond clair",
  },
];

export interface ColorRole {
  name: string;
  /** Clé du thème de Naive UI */
  key: Exclude<keyof ThemeColors, "glass">;
  description: string;
}

export const COLOR_ROLES: ColorRole[] = [
  {
    name: "Fond de page",
    key: "pageColor",
    description: "Derrière les listes et les formulaires",
  },
  { name: "Surface", key: "cardColor", description: "Groupes de champs, cartes" },
  { name: "Texte", key: "textColor1", description: "Titres et textes" },
  {
    name: "Texte secondaire",
    key: "textColor3",
    description: "Aides, dates, légendes",
  },
  {
    name: "Action principale",
    key: "primaryColor",
    description: "Un seul bouton par écran",
  },
  {
    name: "Texte sur l'action",
    key: "baseColor",
    description: "Libellé et icône du bouton principal",
  },
  {
    name: "Contrôle",
    key: "buttonColor2",
    description: "Bouton secondaire, tuile d'une liste",
  },
  {
    name: "Bordure de champ",
    key: "borderColor",
    description: "Au moins 3:1 avec le fond",
  },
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
