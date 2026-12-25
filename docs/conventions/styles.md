# Styles

Les règles marquées **`lint`** sont vérifiées par `yarn lint`.

Dans l'ordre de préférence :

1. **Un composant `h-*`** pour la mise en page : `<h-flex vertical>`, `<h-grid>`, plutôt que `class="tw:flex tw:flex-col"`. **`lint`**
2. **Des classes Tailwind** pour les ajustements ponctuels : marges, largeurs, alignement du texte (`tw:mt-3`, `tw:max-w-4xl`). Le préfixe `tw:` est obligatoire (`assets/tailwind.css`). **Au plus 5 classes par élément**, pour que le template reste lisible. **`lint`**
3. **Une classe nommée dans `<style lang="scss" scoped>`** pour tout le reste : au-delà de 5 classes, états (`:hover`), animations, `:deep()`, media queries.

Et :

- Valeurs du design (marge de page, rayons, courbes d'animation) : les variables CSS de `assets/base.scss`, comme `var(--radius-card)`. Largeurs d'écran : celles de `assets/variables.scss`, avec `@use "@/assets/variables";` puis `variables.$sn-phone`. Une valeur qui revient devient une variable.
- Couleurs : les variables CSS de `assets/colors.scss`, choisies par leur rôle (`var(--color-action)`, `var(--color-text-soft)`) et non par leur valeur. Elles changent seules avec le thème. Les thèmes de Naive UI (`assets/themes/`) reprennent les mêmes valeurs en dur, parce que Naive en calcule des teintes : une couleur modifiée d'un côté l'est aussi de l'autre. La page `/charte` montre ces couleurs, ces boutons et ces champs tels que le site les utilise : elle suit le code, mais ses textes se relisent quand une règle change.
- Verre : `class="glass glass--thin|medium|thick|dense"` (`assets/glass.scss`). Plus il y a de texte à lire dessus, plus il est couvrant.
- `scoped` toujours. Les classes partagées par plusieurs composants (`.glass--thick`, `.on-slide`) vivent dans `assets/`.
- Un `<style>` non scoped dans un composant ne sert qu'à cibler du contenu téléporté hors du composant (menu déroulant, modale), avec un commentaire qui le dit.
- `:deep()` sert dans les wrappers à ajuster l'intérieur d'un composant Naive UI. Ailleurs, c'est le signe qu'il manque une prop ou une variante au wrapper.
- Classes en kebab-case, imbriquées sous une classe racine au nom du composant (`.member-card .name`).
