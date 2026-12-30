import type { GlobalThemeOverrides } from "naive-ui";
import { createThemeOverrides, type ThemeColors } from "@/assets/themes/naive.common";
import { DARK_COLORS } from "@/assets/themes/naive.dark";
import { LIGHT_COLORS } from "@/assets/themes/naive.light";
import type { ThemeType } from "@/types/User";

const RADIUS = "0.5rem";

/** Fonds neutres : le bordeaux et le jaune ne marquent que la navigation et les actions */
export const ADMIN_COLORS: Record<ThemeType, ThemeColors> = {
  dark: {
    ...DARK_COLORS,
    baseColor: "#2a0a0b",
    textColor1: "#fbf8f8",
    textColor2: "#e9e3e3",
    textColor3: "#aa9fa0",
    placeholderColor: "#8f8485",
    iconColor: "#aa9fa0",
    dividerColor: "rgba(255, 255, 255, 0.09)",
    borderColor: "rgba(255, 255, 255, 0.2)",
    hoverColor: "rgba(255, 255, 255, 0.06)",
    buttonColor2: "rgba(255, 255, 255, 0.08)",
    buttonColor2Hover: "rgba(255, 255, 255, 0.13)",
    buttonColor2Pressed: "rgba(255, 255, 255, 0.05)",
    inputColor: "rgba(255, 255, 255, 0.04)",
    boxShadow1: "0 1px 2px rgba(0, 0, 0, 0.3)",
    boxShadow2: "0 0 0 1px rgba(255, 255, 255, 0.1), 0 12px 32px -8px rgba(0, 0, 0, 0.6)",
    boxShadow3: "0 0 0 1px rgba(255, 255, 255, 0.1), 0 24px 64px -12px rgba(0, 0, 0, 0.7)",
    pageColor: "#151213",
    cardColor: "#1e1a1b",
    tableColor: "#1e1a1b",
    tableHeaderColor: "#242021",
    modalColor: "#262122",
    popoverColor: "#2a2526",
  },
  light: {
    ...LIGHT_COLORS,
    textColor1: "#221617",
    textColor2: "#3a2b2c",
    textColor3: "#74676a",
    placeholderColor: "#8b7e80",
    iconColor: "#74676a",
    dividerColor: "rgba(34, 22, 23, 0.1)",
    borderColor: "rgba(34, 22, 23, 0.22)",
    hoverColor: "rgba(34, 22, 23, 0.045)",
    buttonColor2: "rgba(34, 22, 23, 0.06)",
    buttonColor2Hover: "rgba(34, 22, 23, 0.1)",
    buttonColor2Pressed: "rgba(34, 22, 23, 0.14)",
    boxShadow1: "0 1px 2px rgba(34, 22, 23, 0.08)",
    boxShadow2: "0 0 0 1px rgba(34, 22, 23, 0.08), 0 12px 32px -8px rgba(34, 22, 23, 0.25)",
    boxShadow3: "0 0 0 1px rgba(34, 22, 23, 0.08), 0 24px 64px -12px rgba(34, 22, 23, 0.35)",
    pageColor: "#f6f4f4",
    cardColor: "#fff",
    tableHeaderColor: "#faf8f8",
    modalColor: "#fff",
    popoverColor: "#fff",
  },
};

/** Navigation : bordeaux dans les deux thèmes */
export const ADMIN_NAV_COLORS: Record<ThemeType, Partial<ThemeColors>> = {
  dark: { cardColor: "#220708", textColor2: "#d9c6c5", textColor3: "#a48785" },
  light: { cardColor: "#3d0505", textColor2: "#ecd9d7", textColor3: "#bd9a97" },
};

// Plus dense que le site : le back office montre des listes et des formulaires, pas des affiches
function getCompactOverrides(colors: ThemeColors): GlobalThemeOverrides {
  return {
    common: {
      ...colors,
      borderRadius: RADIUS,
      borderRadiusSmall: "0.375rem",
      borderRadiusLarge: "0.75rem",
      heightTiny: "1.625rem",
      heightSmall: "2rem",
      heightMedium: "2.25rem",
      heightLarge: "2.5rem",
      fontSize: "0.875rem",
      fontSizeMini: "0.8125rem",
      fontSizeTiny: "0.8125rem",
      fontSizeSmall: "0.875rem",
      fontSizeMedium: "0.875rem",
      fontSizeLarge: "0.9375rem",
      fontSizeHuge: "1rem",
      bodyColor: colors.pageColor,
      pageMargin: "clamp(1rem, 2.5vw, 2rem)",
    },
    Alert: { borderRadius: "0.75rem", padding: "0.75rem 1rem", fontSize: "0.875rem" },
    Breadcrumb: { fontSize: "0.8125rem", itemTextColor: colors.textColor3 },
    Button: {
      borderRadiusTiny: RADIUS,
      borderRadiusSmall: RADIUS,
      borderRadiusMedium: RADIUS,
      borderRadiusLarge: RADIUS,
      fontSizeLarge: "0.9375rem",
      paddingTiny: "0 0.5rem",
      paddingSmall: "0 0.75rem",
      paddingMedium: "0 0.875rem",
      paddingLarge: "0 1rem",
      iconSizeSmall: "1.0625rem",
      iconSizeMedium: "1.125rem",
      iconSizeLarge: "1.25rem",
      iconMarginMedium: "0.375rem",
      fontWeight: "600",
      fontWeightStrong: "600",
    },
    Card: {
      borderRadius: "0.75rem",
      borderColor: colors.dividerColor,
      paddingSmall: "0.875rem 1rem 1rem",
      paddingMedium: "1.125rem 1.25rem 1.25rem",
      titleFontSizeSmall: "0.9375rem",
      titleFontSizeMedium: "1rem",
      titleFontWeight: "600",
    },
    Checkbox: { sizeMedium: "1.0625rem", borderRadius: "0.25rem" },
    DataTable: {
      borderRadius: "0.75rem",
      borderColor: colors.dividerColor,
      thColor: colors.tableHeaderColor,
      thColorHover: colors.tableHeaderColor,
      thColorSorting: colors.tableHeaderColor,
      thTextColor: colors.textColor3,
      thFontWeight: "600",
      thPaddingMedium: "0.5rem 0.75rem",
      tdPaddingMedium: "0.5rem 0.75rem",
      tdColorSorting: "transparent",
      fontSizeMedium: "0.875rem",
    },
    Dialog: {
      borderRadius: "0.875rem",
      padding: "1.25rem",
      contentMargin: "0.75rem 0 1.25rem",
      titleFontSize: "1.125rem",
      titleFontWeight: "600",
      closeSize: "1.75rem",
      closeIconSize: "1.125rem",
      closeBorderRadius: RADIUS,
      closeMargin: "1rem 1rem 0 0",
    },
    Drawer: { bodyPadding: "0" },
    Dropdown: {
      color: colors.popoverColor,
      borderRadius: "0.625rem",
      padding: "0.25rem",
      optionHeightMedium: "2.125rem",
      optionIconSizeMedium: "1.0625rem",
    },
    Form: {
      labelFontSizeTopMedium: "0.8125rem",
      labelFontWeight: "600",
      labelPaddingVertical: "0 0 0.25rem",
      feedbackFontSizeMedium: "0.8125rem",
      feedbackHeightMedium: "1.25rem",
      feedbackPadding: "0.1875rem 0 0",
    },
    Input: { paddingSmall: "0 0.625rem", paddingMedium: "0 0.75rem", iconSize: "1.0625rem" },
    Message: { borderRadius: "0.625rem", padding: "0.625rem 0.875rem" },
    Modal: { peers: { Card: { borderRadius: "0.875rem", boxShadow: colors.boxShadow3 } } },
    Pagination: { itemBorderRadius: RADIUS },
    Popover: { color: colors.popoverColor, borderRadius: "0.625rem", padding: "0.625rem 0.875rem" },
    Radio: {
      buttonHeightMedium: "1.75rem",
      buttonBorderRadius: "0.375rem",
    },
    Select: {
      peers: {
        InternalSelection: { paddingSingle: "0 1.75rem 0 0.75rem" },
        InternalSelectMenu: {
          borderRadius: "0.625rem",
          optionHeightSmall: "32px",
          optionHeightMedium: "34px",
        },
      },
    },
    Tabs: {
      tabFontSizeMedium: "0.875rem",
      tabGapMediumLine: "1.5rem",
      tabPaddingMediumLine: "0.5rem 0 0.625rem",
      tabTextColorLine: colors.textColor3,
      tabFontWeightActive: "600",
    },
    Tag: { borderRadius: "0.375rem", fontWeightStrong: "600" },
    Tooltip: {
      borderRadius: RADIUS,
      padding: "0.375rem 0.625rem",
      color: colors.popoverColor,
    },
    Typography: {
      headerFontWeight: "600",
      headerFontSize1: "1.375rem",
      headerFontSize2: "1rem",
      headerFontSize3: "0.9375rem",
    },
  };
}

// Au doigt : de quoi viser juste. Sous 1rem, Safari zoome sur un champ dès qu'on y écrit
const TOUCH_OVERRIDES: GlobalThemeOverrides = {
  common: {
    heightSmall: "2.5rem",
    heightMedium: "2.75rem",
    heightLarge: "3rem",
    fontSizeSmall: "1rem",
    fontSizeMedium: "1rem",
    fontSizeLarge: "1rem",
  },
  Button: { fontSizeSmall: "0.9375rem", fontSizeMedium: "0.9375rem", fontSizeLarge: "1rem" },
  Checkbox: { sizeMedium: "1.375rem" },
  DataTable: { fontSizeMedium: "0.9375rem", tdPaddingMedium: "0.625rem 0.75rem" },
  Dropdown: { optionHeightMedium: "2.75rem", fontSizeMedium: "1rem" },
  Radio: { buttonHeightMedium: "2.25rem", fontSizeMedium: "0.9375rem" },
};

/** Réunit des réglages, composant par composant. Les derniers l'emportent */
function mergeOverrides(...themes: Record<string, object | undefined>[]): GlobalThemeOverrides {
  const names = themes.flatMap(theme => Object.keys(theme));

  return Object.fromEntries(
    names.map(name => [name, themes.reduce((merged, theme) => ({ ...merged, ...theme[name] }), {})])
  );
}

export function createAdminOverrides(colors: ThemeColors, isTouch: boolean): GlobalThemeOverrides {
  return mergeOverrides(
    { ...createThemeOverrides(colors) },
    { ...getCompactOverrides(colors) },
    isTouch ? { ...TOUCH_OVERRIDES } : {}
  );
}
