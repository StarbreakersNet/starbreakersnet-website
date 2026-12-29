import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

/**
 * État d'une liste (recherche, filtres, tri, page) gardé dans l'adresse : il survit au retour depuis une
 * fiche, et se partage. Ce qui vaut sa valeur par défaut n'y est pas écrit.
 */
export function useListQuery<T extends Record<string, string>>(defaults: T) {
  const route = useRoute();
  const router = useRouter();

  const query = computed(
    () =>
      Object.fromEntries(
        Object.entries(defaults).map(([key, value]) => [key, String(route.query[key] ?? value)])
      ) as T
  );

  function update(changes: Partial<T>) {
    // Un autre filtre ou un autre tri ramène à la première page
    const next = { ...query.value, page: "1", ...changes };

    return router.replace({
      query: Object.fromEntries(
        Object.entries(next).filter(([key, value]) => value !== (defaults[key] ?? "1"))
      ),
    });
  }

  return { query, update };
}
