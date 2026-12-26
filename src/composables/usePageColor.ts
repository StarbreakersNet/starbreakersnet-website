import { useThemeVars } from "naive-ui";
import { onBeforeUnmount, toValue, watchEffect, type MaybeRefOrGetter } from "vue";

/**
 * Couleur du fond de la page, le temps que le composant est affiché. Safari sur iPhone la montre
 * derrière la barre d'état et la barre d'adresse, là où rien de ce qui est fixe ne s'affiche.
 */
export function usePageColor(color: MaybeRefOrGetter<string>) {
  const themeVars = useThemeVars();

  function setPageColor(value: string) {
    document.body.style.backgroundColor = value;
  }

  watchEffect(
    () => {
      // n-global-style remet sa couleur à chaque changement de thème : on repasse après lui
      void themeVars.value.bodyColor;
      setPageColor(toValue(color));
    },
    { flush: "post" }
  );

  onBeforeUnmount(() => setPageColor(themeVars.value.bodyColor));
}
