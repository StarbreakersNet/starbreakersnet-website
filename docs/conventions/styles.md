# Styles

Les règles marquées **`lint`** sont vérifiées par `yarn lint`.

Dans l'ordre de préférence :

1. **Un composant `h-*`** pour la mise en page : `<h-flex vertical>`, `<h-grid>`, plutôt que `class="tw:flex tw:flex-col"`. **`lint`**
2. **Des classes Tailwind** pour les ajustements ponctuels : marges, largeurs, alignement du texte (`tw:mt-3`, `tw:max-w-4xl`). Le préfixe `tw:` est obligatoire (`assets/tailwind.css`). **Au plus 5 classes par élément**, pour que le template reste lisible. **`lint`**
3. **Une classe nommée dans `<style lang="scss" scoped>`** pour tout le reste : au-delà de 5 classes, états (`:hover`), animations, `:deep()`, media queries.

Et :

- Valeurs hors du thème (largeurs d'écran, reflet du verre, courbe de l'anneau) : les variables de `assets/variables.scss`, avec `@use "@/assets/variables";` puis `variables.$sn-phone`. Une valeur qui revient devient une variable.
- Couleurs, rayons, marge de page, tailles de texte : le thème de Naive UI (`assets/themes/`) est la seule source. Dans un style, on lit ses variables, sous les mêmes noms que son composant `n-el` : `primaryColor` devient `var(--primary-color)`, `cardColor` devient `var(--card-color)`. Dans un script, `useThemeVars()`. Elles changent seules avec le thème. L'apparence d'un composant Naive UI se règle dans `createThemeOverrides` (`naive.common.ts`), pas en CSS. La page `/charte` montre ces couleurs, ces boutons et ces champs tels que le site les utilise : elle suit le code et nomme les clés du thème (`primaryColor`), mais ses textes se relisent quand une règle change.
- Pas de variable CSS globale à côté du thème. Si Naive UI n'a vraiment pas d'équivalent, comme pour les couleurs de la marque, on ajoute une clé au thème, déclarée dans `types/Theme.ts`. Une variable CSS reste possible à l'intérieur d'un composant, pour une valeur calculée ou réglée par son parent.
- Verre : `class="glass glass--thin|medium|thick|dense"` (`assets/glass.scss`). Plus il y a de texte à lire dessus, plus il est couvrant.
- `scoped` toujours. Les classes partagées par plusieurs composants (`.glass--thick`, `.liquid-glass`) vivent dans `assets/`.
- Un `<style>` non scoped dans un composant ne sert qu'à cibler du contenu téléporté hors du composant (menu déroulant, modale), avec un commentaire qui le dit.
- `:deep()` sert dans les wrappers à ajuster l'intérieur d'un composant Naive UI. Ailleurs, c'est le signe qu'il manque une prop ou une variante au wrapper.
- Classes en kebab-case, imbriquées sous une classe racine au nom du composant (`.member-card .name`).
