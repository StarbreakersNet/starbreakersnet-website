import type { CustomThemeCommonVars, GlobalThemeOverrides, ThemeCommonVars } from "naive-ui";

export type ThemeColors = Partial<ThemeCommonVars & CustomThemeCommonVars> &
  Pick<
    ThemeCommonVars,
    | "infoColorSuppl"
    | "successColorSuppl"
    | "warningColorSuppl"
    | "errorColorSuppl"
    | "popoverColor"
  >;

const COMMON: GlobalThemeOverrides["common"] = {
  fontFamily: '"Figtree Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
  fontWeightStrong: "600",
  borderRadius: "12px",
  borderRadiusSmall: "8px",
  fontSize: "1.0625rem",
  fontSizeMini: "0.875rem",
  fontSizeTiny: "0.875rem",
  fontSizeSmall: "0.875rem",
  fontSizeMedium: "1rem",
  fontSizeLarge: "1.0625rem",
  fontSizeHuge: "1.0625rem",
  lineHeight: "1.5",
  brandPrimaryColor: "#610505",
  brandDeepColor: "#4c0404",
  brandAccentColor: "#fcee00",
};

function tint(color: string, background: string) {
  return `color-mix(in srgb, ${color} 16%, ${background})`;
}

/** Le thème de Naive UI tiré des couleurs d'un thème : la seule source des couleurs du site */
export function createThemeOverrides(colors: ThemeColors): GlobalThemeOverrides {
  return {
    common: { ...COMMON, ...colors },
    Button: {
      // Le rouge d'un texte n'est pas celui d'un bouton plein, plus soutenu
      colorError: "#c8102e",
      colorHoverError: "#de2743",
      colorPressedError: "#a00b23",
      colorFocusError: "#de2743",
      colorDisabledError: "#c8102e",
      textColorError: "#fff",
      textColorHoverError: "#fff",
      textColorPressedError: "#fff",
      textColorFocusError: "#fff",
      textColorDisabledError: "#fff",
    },
    Card: {
      closeBorderRadius: "8px",
      titleFontWeight: "700",
    },
    Message: {
      borderRadius: "22px",
      padding: "14px 20px",
      maxWidth: "min(80vw, 40rem)",
      colorInfo: tint(colors.infoColorSuppl, colors.popoverColor),
      colorSuccess: tint(colors.successColorSuppl, colors.popoverColor),
      colorWarning: tint(colors.warningColorSuppl, colors.popoverColor),
      colorError: tint(colors.errorColorSuppl, colors.popoverColor),
    },
    Notification: {
      borderRadius: "22px",
    },
  };
}
