import { useThemeVars } from "naive-ui";
import { watchEffect } from "vue";
import { getThemeCssVars } from "@/utils/naiveTheme";

/**
 * Donne aux styles les variables du thème de Naive UI. Elles sont posées sur la page entière, parce que
 * les menus, fenêtres et messages sont affichés hors de l'application, où `n-el` ne les atteindrait pas.
 */
export function useThemeCssVars() {
  const themeVars = useThemeVars();

  watchEffect(() => {
    for (const [name, value] of Object.entries(getThemeCssVars(themeVars.value))) {
      document.documentElement.style.setProperty(name, value);
    }
  });
}
