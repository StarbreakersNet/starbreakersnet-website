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

const COMMON = {
  fontFamily: '"Figtree Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
  fontWeightStrong: "600",
  borderRadius: "18px",
  borderRadiusSmall: "10px",
  borderRadiusLarge: "32px",
  heightTiny: "34px",
  heightSmall: "44px",
  heightMedium: "54px",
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
  pageMargin: "max(22px, 4.45vw)",
  brandPrimaryColor: "#610505",
  brandDeepColor: "#4c0404",
  brandAccentColor: "#fcee00",
  brandInkColor: "#2a0a0b",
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
  const fieldBorder = `1.5px solid ${colors.borderColor}`;
  const fieldBorderError = `2.5px solid ${colors.errorColor}`;
  const fieldBorderFocus = `2.5px solid ${colors.textColorBase}`;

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
    Button: {
      heightMedium: "50px",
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
      waveOpacity: "0",
      border: NO_BORDER,
      borderHover: NO_BORDER,
      borderPressed: NO_BORDER,
      borderFocus: NO_BORDER,
      borderDisabled: NO_BORDER,
      borderPrimary: NO_BORDER,
      borderHoverPrimary: NO_BORDER,
      borderPressedPrimary: NO_BORDER,
      borderFocusPrimary: NO_BORDER,
      borderDisabledPrimary: NO_BORDER,
      borderError: NO_BORDER,
      borderHoverError: NO_BORDER,
      borderPressedError: NO_BORDER,
      borderFocusError: NO_BORDER,
      borderDisabledError: NO_BORDER,
      color: colors.buttonColor2,
      colorHover: colors.buttonColor2Hover,
      colorPressed: colors.buttonColor2Pressed,
      colorFocus: colors.buttonColor2Hover,
      colorDisabled: colors.buttonColor2,
      colorQuaternaryHover: colors.buttonColor2,
      textColorHover: colors.textColor2,
      textColorPressed: colors.textColor2,
      textColorFocus: colors.textColor2,
      textColorTextHover: colors.textColor2,
      textColorTextPressed: colors.textColor2,
      textColorTextFocus: colors.textColor2,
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
      paddingMedium: "26px 28px 30px",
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
      padding: "36px 36px 32px",
      contentMargin: "16px 0 24px",
      titleFontSize: "2.125rem",
      titleFontWeight: "700",
      closeSize: "44px",
      closeIconSize: "24px",
      closeBorderRadius: "22px",
      closeMargin: "24px 24px 0 0",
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
      colorFocus: "#fff",
      colorFocusError: "#fff",
      border: fieldBorder,
      borderHover: fieldBorder,
      borderDisabled: fieldBorder,
      borderFocus: "1.5px solid transparent",
      boxShadowFocus: colors.boxShadow1,
      borderError: fieldBorderError,
      borderHoverError: fieldBorderError,
      borderFocusError: fieldBorderError,
      boxShadowFocusError: colors.boxShadow1,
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
    Notification: {
      borderRadius: "22px",
    },
    Popover: {
      color: colors.modalColor,
      borderRadius: "22px",
      padding: "14px 18px",
    },
    Radio: {
      buttonHeightMedium: "42px",
      buttonBorderRadius: "21px",
      fontSizeMedium: "1rem",
      buttonColor: "transparent",
      buttonColorActive: colors.primaryColor,
      buttonTextColorHover: colors.textColor2,
      buttonTextColorActive: colors.baseColor,
    },
    Select: {
      peers: {
        InternalSelection: {
          paddingSingle: "0 40px 0 18px",
          border: fieldBorder,
          borderHover: fieldBorder,
          borderActive: fieldBorderFocus,
          borderFocus: fieldBorderFocus,
          boxShadowActive: "none",
          boxShadowFocus: "none",
        },
        InternalSelectMenu: {
          color: colors.modalColor,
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
      headerFontWeight1: "700",
      headerFontWeight4: "700",
    },
  };
}
