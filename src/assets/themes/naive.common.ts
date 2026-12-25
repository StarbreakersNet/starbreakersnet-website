import type { GlobalThemeOverrides } from "naive-ui";

export default <GlobalThemeOverrides>{
  common: {
    fontFamily: '"Figtree Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
    fontWeightStrong: "600",
    borderRadius: "12px",
    borderRadiusSmall: "8px",
    fontSize: "16px",
    fontSizeMini: "14px",
    fontSizeTiny: "14px",
    fontSizeSmall: "14px",
    fontSizeMedium: "16px",
    fontSizeLarge: "17px",
    fontSizeHuge: "17px",
    lineHeight: "1.5",
  },
  Card: {
    closeBorderRadius: "8px",
    titleFontWeight: "700",
  },
};
