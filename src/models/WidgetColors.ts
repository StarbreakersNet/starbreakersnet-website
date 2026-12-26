import type { ThemeColors } from "@/assets/themes/naive.common";
import type { ThemeType } from "@/types/User";

// Le verre est derrière la carte (WidgetFrame). Couleurs plus soutenues que celles du site : elles se
// lisent aussi quand le fond d'écran est noir en clair, ou blanc en sombre
export const WIDGET_COLORS: Record<ThemeType, Partial<ThemeColors>> = {
  dark: { cardColor: "transparent", textColor3: "rgba(255, 255, 255, 0.92)" },
  light: {
    cardColor: "transparent",
    primaryColor: "#3a0303",
    textColor3: "rgba(42, 10, 11, 0.95)",
  },
};
