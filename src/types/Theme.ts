import "naive-ui";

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
    /** Bord d'un verre éclairé par le haut */
    boxShadowGlass: string;
    /** Entre le bord de l'écran et le contenu */
    pageMargin: string;
  }
}
