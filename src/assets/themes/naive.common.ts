import type { CustomThemeCommonVars, GlobalThemeOverrides, ThemeCommonVars } from "naive-ui";

export type ThemeColors = Partial<ThemeCommonVars & CustomThemeCommonVars> &
  Pick<
    ThemeCommonVars,
    | "baseColor"
    | "bodyColor"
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
  >;

const GLASS_RIM = [
  "inset 0 2px 1px -0.5px light-dark(rgb(255 255 255 / 0.85), rgb(255 255 255 / 0.36))",
  "inset 1.5px 0 1px -0.5px light-dark(rgb(255 255 255 / 0.4), rgb(255 255 255 / 0.12))",
  "inset -1.5px 0 1px -0.5px light-dark(rgb(255 255 255 / 0.4), rgb(255 255 255 / 0.12))",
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
  borderRadius: "18px",
  borderRadiusSmall: "10px",
  borderRadiusLarge: "32px",
  heightTiny: "34px",
  heightSmall: "44px",
  heightMedium: "50px",
  heightLarge: "56px",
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
  pageMargin: "max(22px, 4.45vw)",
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
      borderRadius: "22px",
      padding: "18px 20px",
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
      linkPadding: "8px 0",
    },
    Button: {
      borderRadiusTiny: BUTTON_RADIUS,
      borderRadiusSmall: BUTTON_RADIUS,
      borderRadiusMedium: BUTTON_RADIUS,
      borderRadiusLarge: BUTTON_RADIUS,
      fontSizeLarge: "1.125rem",
      paddingTiny: "0 12px",
      paddingSmall: "0 16px",
      paddingMedium: "0 24px",
      paddingLarge: "0 28px",
      iconSizeSmall: "20px",
      iconSizeMedium: "23px",
      iconSizeLarge: "24px",
      iconMarginMedium: "9px",
      iconMarginLarge: "9px",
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
      paddingSmall: "20px 22px 24px",
      // Sans espace dans les parenthèses : Naive UI découpe cette valeur aux espaces
      paddingMedium: "clamp(20px,3vw,26px) clamp(18px,3vw,28px) clamp(22px,3vw,30px)",
      titleFontSizeSmall: "1.25rem",
      titleFontSizeMedium: "1.625rem",
      titleFontWeight: "700",
      closeBorderRadius: "22px",
      closeSize: "44px",
      closeIconSize: "24px",
    },
    Dialog: {
      border: NO_BORDER,
      borderRadius: "40px",
      padding: "clamp(28px, 4vw, 36px) clamp(22px, 4vw, 36px) clamp(24px, 4vw, 32px)",
      contentMargin: "16px 0 24px",
      titleFontSize: "clamp(1.875rem, 4vw, 2.125rem)",
      titleFontWeight: "700",
      closeSize: "44px",
      closeIconSize: "24px",
      closeBorderRadius: "22px",
      closeMargin: "24px 24px 0 0",
    },
    Drawer: {
      borderRadius: "0",
      headerPadding: `28px ${COMMON.pageMargin} 16px`,
      headerBorderBottom: NO_BORDER,
      bodyPadding: `16px ${COMMON.pageMargin} 32px`,
      titleFontSize: "clamp(1.875rem, 4vw, 2.125rem)",
      titleFontWeight: "700",
      closeSize: "44px",
      closeIconSize: "24px",
      closeBorderRadius: "22px",
    },
    Dropdown: {
      color: colors.modalColor,
      borderRadius: "28px",
      padding: "8px",
      optionHeightMedium: "48px",
      optionIconSizeMedium: "22px",
    },
    Form: {
      labelFontSizeTopMedium: "0.9375rem",
      labelFontSizeLeftMedium: "0.9375rem",
      labelFontWeight: "600",
      labelPaddingVertical: "0 0 7px",
      feedbackFontSizeMedium: "0.875rem",
      feedbackHeightMedium: "28px",
      feedbackPadding: "7px 0 0",
      asteriskColor: colors.textColor3,
    },
    Input: {
      paddingSmall: "0 14px",
      paddingMedium: "0 18px",
      fontWeight: "500",
      iconSize: "22px",
      boxShadowFocus: fieldFocus,
      boxShadowFocusError: fieldFocusError,
    },
    Message: {
      borderRadius: "22px",
      padding: "14px 20px",
      maxWidth: "min(80vw, 40rem)",
      colorInfo: mix(colors.infoColorSuppl, 16, colors.popoverColor),
      colorSuccess: mix(colors.successColorSuppl, 16, colors.popoverColor),
      colorWarning: mix(colors.warningColorSuppl, 16, colors.popoverColor),
      colorError: mix(colors.errorColorSuppl, 16, colors.popoverColor),
    },
    Modal: {
      peers: { Card: { borderRadius: "40px", boxShadow: COMMON.boxShadow3 } },
    },
    Notification: {
      width: "min(35rem, calc(100vw - 2rem))",
      borderRadius: "22px",
    },
    Popover: {
      color: colors.modalColor,
      borderRadius: "22px",
      padding: "14px 18px",
    },
    Radio: {
      buttonHeightMedium: COMMON.heightSmall,
      buttonBorderRadius: BUTTON_RADIUS,
      buttonColor: "transparent",
      buttonColorActive: colors.primaryColor,
      buttonTextColorActive: colors.baseColor,
    },
    Select: {
      peers: {
        InternalSelection: {
          paddingSingle: "0 40px 0 18px",
          boxShadowActive: fieldFocus,
          boxShadowFocus: fieldFocus,
          boxShadowActiveError: fieldFocusError,
          boxShadowFocusError: fieldFocusError,
        },
        InternalSelectMenu: {
          borderRadius: "22px",
          optionHeightMedium: "44px",
        },
      },
    },
    Tabs: {
      colorSegment: colors.buttonColor2,
      tabBorderRadius: COMMON.borderRadius,
      tabFontSizeMedium: "1rem",
      tabPaddingMediumSegment: "9px 0",
    },
    Tooltip: {
      color: mix(colors.modalColor, 60, colors.bodyColor),
      textColor: colors.textColor2,
      borderRadius: "14px",
      padding: "8px 14px",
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
