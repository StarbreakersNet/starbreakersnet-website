import type { ThemeColors } from "@/assets/themes/naive.common";
import type { ThemeType } from "@/types/User";

// Le verre est derrière la carte (WidgetFrame), et le texte secondaire se lit encore à travers
export const WIDGET_COLORS: Record<ThemeType, Partial<ThemeColors>> = {
  dark: { cardColor: "transparent", textColor3: "rgba(255, 255, 255, 0.84)" },
  light: { cardColor: "transparent", textColor3: "rgba(42, 10, 11, 0.84)" },
};
