import type { CustomThemeCommonVars, GlobalThemeOverrides, ThemeCommonVars } from "naive-ui";

export type ThemeColors = Partial<ThemeCommonVars & CustomThemeCommonVars> &
  Pick<
    ThemeCommonVars,
    | "baseColor"
    | "borderColor"
    | "boxShadow1"
    | "buttonColor2"
    | "buttonColor2Hover"
    | "buttonColor2Pressed"
    | "cardColor"
    | "errorColor"
    | "errorColorSuppl"
    | "infoColor"
    | "infoColorSuppl"
    | "modalColor"
    | "popoverColor"
    | "primaryColor"
    | "successColor"
    | "successColorSuppl"
    | "textColorBase"
    | "textColor2"
    | "textColor3"
    | "warningColor"
    | "warningColorSuppl"
  > &
  Pick<CustomThemeCommonVars, "glass" | "pageColor">;

const GLASS_REFLECTION = "light-dark(rgb(255 255 255 / 0.6), rgb(255 255 255 / 0.42))";
const GLASS_GLOW = "light-dark(rgb(255 255 255 / 0.1), rgb(255 255 255 / 0.05))";
const GLASS_SIDE = "light-dark(rgb(0 0 0 / 0.23), rgb(0 0 0 / 0.62))";

// Bord d'iOS 27 : la lumière vient d'en haut et d'en bas, un trait sombre extérieur marque les côtés
const GLASS_RIM = [
  `inset 0 1.4px 1.3px -0.7px ${GLASS_REFLECTION}`,
  `inset 0 -1.4px 1.3px -0.7px ${GLASS_REFLECTION}`,
  `inset 0 7px 7px -3.5px ${GLASS_GLOW}`,
  `inset 0 -7px 7px -3.5px ${GLASS_GLOW}`,
  "0 0 0 0.5px light-dark(rgb(0 0 0 / 0.1), transparent)",
  `0.5px 0 0 ${GLASS_SIDE}`,
  `-0.5px 0 0 ${GLASS_SIDE}`,
].join(", ");

/** Couleurs de la marque, les mêmes dans les deux thèmes */
export const BRAND = {
  brandPrimaryColor: "#610505",
  brandDeepColor: "#4c0404",
  brandAccentColor: "#fcee00",
  brandInkColor: "#2a0a0b",
};

const COMMON = {
  fontFamily: '"Figtree Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
  fontWeightStrong: "600",
  borderRadius: "1.125rem",
  borderRadiusSmall: "0.625rem",
  borderRadiusLarge: "2rem",
  heightTiny: "2.125rem",
  heightSmall: "2.75rem",
  heightMedium: "3.125rem",
  heightLarge: "3.5rem",
  fontSize: "1.0625rem",
  fontSizeMini: "0.875rem",
  fontSizeTiny: "0.875rem",
  fontSizeSmall: "0.9375rem",
  fontSizeMedium: "1.0625rem",
  fontSizeLarge: "1.0625rem",
  fontSizeHuge: "1.0625rem",
  lineHeight: "1.5",
  cubicBezierEaseOut: "cubic-bezier(0.25, 0.8, 0.25, 1)",
  boxShadowGlass: GLASS_RIM,
  boxShadow2: `${GLASS_RIM}, 0 24px 50px -18px rgb(0 0 0 / 0.55)`,
  boxShadow3: `${GLASS_RIM}, 0 40px 90px -20px rgb(0 0 0 / 0.55)`,
  pageMargin: "max(1.375rem, 4.45vw)",
  bodyColor: BRAND.brandDeepColor,
  ...BRAND,
} satisfies GlobalThemeOverrides["common"];

/** Rouge d'un bouton plein, plus soutenu que celui d'un texte (`errorColor`) */
export const DANGER_BUTTON = { color: "#c8102e", hover: "#de2743", pressed: "#a00b23" };

const NO_BORDER = "none";
const BUTTON_RADIUS = "999px";

function mix(color: string, percentage: number, other = "transparent") {
  return `color-mix(in srgb, ${color} ${percentage}%, ${other})`;
}

/** Le thème de Naive UI tiré des couleurs d'un thème : la seule source des couleurs du site */
export function createThemeOverrides(colors: ThemeColors): GlobalThemeOverrides {
  // Champ actif : le halo de Naive UI, et une ombre portée qui le soulève
  const fieldFocus = `0 0 0 2px ${mix(colors.primaryColor, 20)}, ${colors.boxShadow1}`;
  const fieldFocusError = `0 0 0 2px ${mix(colors.errorColor, 20)}, ${colors.boxShadow1}`;

  return {
    common: { ...COMMON, ...colors },
    Alert: {
      borderRadius: "1.375rem",
      padding: "1.125rem 1.25rem",
      fontSize: "1rem",
      titleFontWeight: "700",
      border: NO_BORDER,
      borderInfo: `1.5px solid ${mix(colors.infoColor, 70)}`,
      borderSuccess: `1.5px solid ${mix(colors.successColor, 70)}`,
      borderWarning: `1.5px solid ${mix(colors.warningColor, 70)}`,
      borderError: `1.5px solid ${mix(colors.errorColor, 70)}`,
      color: colors.cardColor,
      colorInfo: mix(colors.infoColor, 16, colors.cardColor),
      colorSuccess: mix(colors.successColor, 16, colors.cardColor),
      colorWarning: mix(colors.warningColor, 16, colors.cardColor),
      colorError: mix(colors.errorColor, 16, colors.cardColor),
      iconColorInfo: colors.infoColor,
      iconColorSuccess: colors.successColor,
      iconColorWarning: colors.warningColor,
      iconColorError: colors.errorColor,
    },
    Anchor: {
      linkFontSize: COMMON.fontSizeMedium,
      linkPadding: "0.5rem 0",
    },
    Button: {
      borderRadiusTiny: BUTTON_RADIUS,
      borderRadiusSmall: BUTTON_RADIUS,
      borderRadiusMedium: BUTTON_RADIUS,
      borderRadiusLarge: BUTTON_RADIUS,
      fontSizeLarge: "1.125rem",
      paddingTiny: "0 0.75rem",
      paddingSmall: "0 1rem",
      paddingMedium: "0 1.5rem",
      paddingLarge: "0 1.75rem",
      iconSizeSmall: "1.25rem",
      iconSizeMedium: "1.4375rem",
      iconSizeLarge: "1.5rem",
      iconMarginMedium: "0.5625rem",
      iconMarginLarge: "0.5625rem",
      fontWeight: "700",
      fontWeightStrong: "700",
      colorError: DANGER_BUTTON.color,
      colorHoverError: DANGER_BUTTON.hover,
      colorPressedError: DANGER_BUTTON.pressed,
      colorFocusError: DANGER_BUTTON.hover,
      colorDisabledError: DANGER_BUTTON.color,
      textColorError: "#fff",
      textColorHoverError: "#fff",
      textColorPressedError: "#fff",
      textColorFocusError: "#fff",
      textColorDisabledError: "#fff",
    },
    Card: {
      borderRadius: COMMON.borderRadiusLarge,
      borderColor: "transparent",
      paddingSmall: "1.25rem 1.375rem 1.5rem",
      // Sans espace dans les parenthèses : Naive UI découpe cette valeur aux espaces
      paddingMedium:
        "clamp(1.25rem,3vw,1.625rem) clamp(1.125rem,3vw,1.75rem) clamp(1.375rem,3vw,1.875rem)",
      titleFontSizeSmall: "1.25rem",
      titleFontSizeMedium: "1.625rem",
      titleFontWeight: "700",
      closeBorderRadius: "1.375rem",
      closeSize: "2.75rem",
      closeIconSize: "1.5rem",
    },
    Dialog: {
      border: NO_BORDER,
      borderRadius: "2.5rem",
      padding:
        "clamp(1.75rem, 4vw, 2.25rem) clamp(1.375rem, 4vw, 2.25rem) clamp(1.5rem, 4vw, 2rem)",
      contentMargin: "1rem 0 1.5rem",
      titleFontSize: "clamp(1.875rem, 4vw, 2.125rem)",
      titleFontWeight: "700",
      closeSize: "2.75rem",
      closeIconSize: "1.5rem",
      closeBorderRadius: "1.375rem",
      closeMargin: "1.5rem 1.5rem 0 0",
    },
    Drawer: {
      borderRadius: "0",
      headerPadding: `1.75rem ${COMMON.pageMargin} 1rem`,
      headerBorderBottom: NO_BORDER,
      bodyPadding: `1rem ${COMMON.pageMargin} 2rem`,
      titleFontSize: "clamp(1.875rem, 4vw, 2.125rem)",
      titleFontWeight: "700",
      closeSize: "2.75rem",
      closeIconSize: "1.5rem",
      closeBorderRadius: "1.375rem",
    },
    Dropdown: {
      color: colors.modalColor,
      borderRadius: "1.75rem",
      padding: "0.5rem",
      optionHeightMedium: "3rem",
      optionIconSizeMedium: "1.375rem",
    },
    Form: {
      labelFontSizeTopMedium: "0.9375rem",
      labelFontSizeLeftMedium: "0.9375rem",
      labelFontWeight: "600",
      labelPaddingVertical: "0 0 0.4375rem",
      feedbackFontSizeMedium: "0.875rem",
      feedbackHeightMedium: "1.75rem",
      feedbackPadding: "0.4375rem 0 0",
      asteriskColor: colors.textColor3,
    },
    Input: {
      paddingSmall: "0 0.875rem",
      paddingMedium: "0 1.125rem",
      fontWeight: "500",
      iconSize: "1.375rem",
      boxShadowFocus: fieldFocus,
      boxShadowFocusError: fieldFocusError,
    },
    Message: {
      borderRadius: "1.375rem",
      padding: "0.875rem 1.25rem",
      maxWidth: "min(80vw, 40rem)",
      colorInfo: mix(colors.infoColorSuppl, 16, colors.popoverColor),
      colorSuccess: mix(colors.successColorSuppl, 16, colors.popoverColor),
      colorWarning: mix(colors.warningColorSuppl, 16, colors.popoverColor),
      colorError: mix(colors.errorColorSuppl, 16, colors.popoverColor),
    },
    Modal: {
      peers: { Card: { borderRadius: "2.5rem", boxShadow: COMMON.boxShadow3 } },
    },
    Notification: {
      width: "min(35rem, calc(100vw - 2rem))",
      borderRadius: "1.375rem",
    },
    Popover: {
      color: colors.modalColor,
      borderRadius: "1.375rem",
      padding: "0.875rem 1.125rem",
    },
    Radio: {
      // Avec la marge de la barre (sRadioGroup), le choix a la hauteur d'un champ
      buttonHeightMedium: `calc(${COMMON.heightMedium} - 0.5rem)`,
      buttonBorderRadius: BUTTON_RADIUS,
      buttonBorderColor: "transparent",
      buttonBorderColorActive: "transparent",
      buttonBoxShadowHover: "none",
      buttonColor: "transparent",
      buttonColorActive: colors.primaryColor,
      buttonTextColorActive: colors.baseColor,
    },
    Select: {
      peers: {
        InternalSelection: {
          paddingSingle: "0 2.5rem 0 1.125rem",
          boxShadowActive: fieldFocus,
          boxShadowFocus: fieldFocus,
          boxShadowActiveError: fieldFocusError,
          boxShadowFocusError: fieldFocusError,
        },
        InternalSelectMenu: {
          borderRadius: "1.375rem",
          // En px : la liste défilante de Naive UI lit ces hauteurs comme des nombres
          optionHeightTiny: "34px",
          optionHeightSmall: "44px",
          optionHeightMedium: "44px",
          optionHeightLarge: "56px",
        },
      },
    },
    Tabs: {
      colorSegment: colors.buttonColor2,
      tabBorderRadius: COMMON.borderRadius,
      tabFontSizeMedium: "1rem",
      tabPaddingMediumSegment: "0.5625rem 0",
    },
    Tooltip: {
      color: mix(colors.modalColor, 60, colors.pageColor),
      textColor: colors.textColor2,
      borderRadius: "0.875rem",
      padding: "0.5rem 0.875rem",
    },
    Typography: {
      aTextColor: colors.textColor2,
      pMargin: "0",
      headerFontWeight: "700",
      headerFontSize1: "clamp(2rem, 4vw, 2.75rem)",
      headerFontSize2: "clamp(1.5rem, 2.5vw, 1.625rem)",
      headerFontSize3: "1.25rem",
      headerMargin1: "0",
      headerMargin2: "0",
      headerMargin3: "0",
    },
  };
}
