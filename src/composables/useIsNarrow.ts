import { onBeforeUnmount, onMounted, ref } from "vue";

/** Vrai tant que l'écran ne dépasse pas cette largeur, en pixels */
export function useIsNarrow(maxWidth: number) {
  const query = window.matchMedia(`(max-width: ${maxWidth}px)`);
  const isNarrow = ref(query.matches);

  function update() {
    isNarrow.value = query.matches;
  }

  onMounted(() => query.addEventListener("change", update));
  onBeforeUnmount(() => query.removeEventListener("change", update));

  return isNarrow;
}
