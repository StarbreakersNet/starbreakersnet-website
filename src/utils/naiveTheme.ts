import { darkTheme, lightTheme } from "naive-ui";
import { createThemeOverrides } from "@/assets/themes/naive.common";
import { DARK_COLORS } from "@/assets/themes/naive.dark";
import { LIGHT_COLORS } from "@/assets/themes/naive.light";
import type { ThemeType } from "@/types/User";

type ThemeChoice = ThemeType | "system";

const THEMES = {
  dark: { base: darkTheme, overrides: createThemeOverrides(DARK_COLORS) },
  light: { base: lightTheme, overrides: createThemeOverrides(LIGHT_COLORS) },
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

export function getNaiveOverrideTheme(theme: ThemeChoice) {
  return THEMES[resolveTheme(theme)].overrides;
}
