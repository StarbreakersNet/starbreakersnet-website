import _ from "lodash";
import { darkTheme, lightTheme } from "naive-ui";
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

/**
 * Les variables communes d'un thème sous les noms du composant `n-el` de Naive UI : `primaryColor`
 * devient `--primary-color`
 */
export function getThemeCssVars(themeVars: object): Record<string, string> {
  return Object.fromEntries(
    Object.entries(themeVars).map(([name, value]) => [`--${_.kebabCase(name)}`, value])
  );
}
