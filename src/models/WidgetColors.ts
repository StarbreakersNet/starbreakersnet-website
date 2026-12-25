import type { ThemeColors } from "@/assets/themes/naive.common";
import type { ThemeType } from "@/types/User";

type WidgetColors = Record<ThemeType, Partial<ThemeColors>>;

// Verre des widgets : un remplissage translucide, qui laisse voir la teinte du fond
export const WIDGET_COLORS: WidgetColors = {
  dark: { cardColor: "rgba(8, 20, 18, 0.36)", textColor3: "rgba(255, 255, 255, 0.84)" },
  light: { cardColor: "rgba(255, 252, 250, 0.84)" },
};

// Sur une photo ou une vidéo : plus couvrant, pour que le texte reste lisible
export const MEDIA_WIDGET_COLORS: WidgetColors = {
  dark: { cardColor: "rgba(14, 11, 13, 0.6)", textColor3: "rgba(255, 255, 255, 0.84)" },
  light: { cardColor: "rgba(255, 252, 250, 0.86)" },
};
