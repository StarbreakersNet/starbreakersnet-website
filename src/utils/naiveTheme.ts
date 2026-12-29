import { darkTheme, lightTheme } from "naive-ui";
import { ADMIN_COLORS, ADMIN_NAV_COLORS, createAdminOverrides } from "@/assets/themes/naive.admin";
import { createThemeOverrides, type ThemeColors } from "@/assets/themes/naive.common";
import { DARK_COLORS } from "@/assets/themes/naive.dark";
import { LIGHT_COLORS } from "@/assets/themes/naive.light";
import type { ThemeType } from "@/types/User";

type ThemeChoice = ThemeType | "system";

const THEMES = {
  dark: { base: darkTheme, colors: DARK_COLORS },
  light: { base: lightTheme, colors: LIGHT_COLORS },
};

export function getOsTheme(): ThemeType {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolveTheme(theme: ThemeChoice): ThemeType {
  return theme === "system" || !theme ? getOsTheme() : theme;
}

export function getNaiveTheme(theme: ThemeChoice) {
  return THEMES[resolveTheme(theme)].base;
}

export function getThemeColors(theme: ThemeType) {
  return THEMES[theme].colors;
}

/** Avec `colors`, un thème qui remplace quelques couleurs, pour une partie de page */
export function getNaiveOverrideTheme(theme: ThemeChoice, colors?: Partial<ThemeColors>) {
  return createThemeOverrides({ ...THEMES[resolveTheme(theme)].colors, ...colors });
}

/** Thème du back office */
export function getAdminOverrideTheme(theme: ThemeType, isTouch: boolean) {
  return createAdminOverrides(ADMIN_COLORS[theme], isTouch);
}

/** Thème de la navigation du back office, toujours écrite en clair sur du bordeaux */
export function getAdminNavOverrideTheme(theme: ThemeType, isTouch: boolean) {
  return createAdminOverrides({ ...ADMIN_COLORS.dark, ...ADMIN_NAV_COLORS[theme] }, isTouch);
}
