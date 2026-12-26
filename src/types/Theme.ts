import "naive-ui";
import type { AdaptiveThickness } from "@/types/GlassThickness";

interface GlassOpacity {
  normal: number;
  /** Quand le fond rend le texte difficile à lire */
  max: number;
}

export interface GlassTheme {
  /** Voile neutre : blanc en clair, noir en sombre */
  color: string;
  /** Flou, et luminosité ramenée du côté du thème */
  filter: string;
  opacity: Record<AdaptiveThickness, GlassOpacity>;
  /** Luminosité du fond, de 0 à 1 : à partir de `easy` l'opacité monte, à `hard` elle est au maximum */
  luminance: { easy: number; hard: number };
}

// Ce que la charte ajoute aux variables communes de Naive UI, seulement quand il n'en a pas
// l'équivalent
declare module "naive-ui" {
  interface CustomThemeCommonVars {
    /** Couleurs de la marque, les mêmes dans les deux thèmes */
    brandPrimaryColor: string;
    brandDeepColor: string;
    brandAccentColor: string;
    brandInkColor: string;
    /** Cartes et grandes surfaces */
    borderRadiusLarge: string;
    glass: GlassTheme;
    /** Bord d'un verre éclairé par le haut */
    boxShadowGlass: string;
    /** Entre le bord de l'écran et le contenu */
    pageMargin: string;
  }
}
