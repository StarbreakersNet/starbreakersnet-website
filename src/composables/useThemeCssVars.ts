import _ from "lodash";
import { useThemeVars } from "naive-ui";
import { watchEffect } from "vue";

/**
 * Donne aux styles les variables du thème de Naive UI, sous les noms de son composant `n-el` :
 * `primaryColor` devient `var(--primary-color)`. Elles sont posées sur la page entière, parce que les
 * menus, fenêtres et messages sont affichés hors de l'application, où `n-el` ne les atteindrait pas.
 */
export function useThemeCssVars() {
  const themeVars = useThemeVars();

  watchEffect(() => {
    for (const [name, value] of Object.entries(themeVars.value)) {
      document.documentElement.style.setProperty(`--${_.kebabCase(name)}`, value);
    }
  });
}
