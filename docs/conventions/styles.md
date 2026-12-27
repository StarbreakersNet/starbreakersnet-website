# Styles

Les règles marquées **`lint`** sont vérifiées par `yarn lint`.

Dans l'ordre de préférence :

1. **Un composant `s-*`** pour la mise en page : `<s-flex vertical>`, `<s-grid>`, plutôt que `class="tw:flex tw:flex-col"`. **`lint`**
2. **Des classes Tailwind** pour les ajustements ponctuels : marges, largeurs, alignement du texte (`tw:mt-3`, `tw:max-w-4xl`). Le préfixe `tw:` est obligatoire (`assets/tailwind.css`). **Au plus 5 classes par élément**, pour que le template reste lisible. **`lint`**
3. **Une classe nommée dans `<style lang="scss" scoped>`** pour tout le reste : au-delà de 5 classes, états (`:hover`), animations, `:deep()`, media queries.

Et :

- Valeurs hors du thème (largeurs d'écran, reflet du verre, courbe de l'anneau) : les variables de `assets/variables.scss`, avec `@use "@/assets/variables";` puis `variables.$sn-phone`. Une valeur qui revient devient une variable.
- Couleurs, rayons, marge de page, tailles de texte : le thème de Naive UI (`assets/themes/`) est la seule source. Un composant les lit avec `const themeVars = useThemeVars();` de Naive UI, et son bloc `<style>` avec `v-bind("themeVars.primaryColor")`. Elles changent seules avec le thème, et suivent un `s-theme-provider` au-dessus du composant. `v-bind` ne marche que dans le `<style>` d'un composant : un mixin de `assets/` reçoit ses couleurs en paramètre, et une règle sur un composant Naive UI affiché hors de l'application (fenêtre, menu) lit les siennes, comme `var(--n-color)`. L'apparence d'un composant Naive UI se règle dans `createThemeOverrides` (`naive.common.ts`), pas en CSS. La page `/charte` montre ces couleurs, ces boutons et ces champs tels que le site les utilise : elle suit le code et nomme les clés du thème (`primaryColor`), mais ses textes se relisent quand une règle change.
- **Tailles en `rem`**, ou en `em` pour ce qui suit la taille du texte autour (rayon d'un code, écart d'un soulignement), thème de Naive UI compris. Le `px` reste pour : les bordures et contours fins, les ombres et les flous, les largeurs d'écran des media queries, les calculs en JavaScript, et ce que Naive UI attend en nombre (`:size`, `:x-gap`, `optionHeight` des listes).
- **Le `body` ne défile jamais** : c'est `.view`, dans `AppLayout`, qui fait défiler la page sous l'en-tête. Donc pas de `window.scrollY` ni de `window.scrollTo`. Un fond qui reste en place pendant que le contenu passe dessus : `<page-backdrop>`. Ce qui est au bas de l'écran laisse la place à la barre de Safari avec `var(--bar-height)`.
- **Hauteur de l'écran : jamais `vh`**, qui vaut `lvh` dans Safari et dépasse l'écran tant que sa barre est déployée. À la place :
  - `svh`, barre déployée, ne change jamais : le choix par défaut dans une page qui défile, pour les hauteurs, les positions et les tailles ;
  - `dvh`, qui suit la barre : seulement pour un écran plein qui ne défile pas (connexion, 404). Ailleurs, tout ce qui suit sauterait pendant le défilement ;
  - `lvh`, barre repliée, ne change jamais : seulement pour un fond qui doit remplir l'écran dans tous les cas.
- Espacer des éléments : `<s-flex :size="12">`, pas un `display: flex` avec `gap` écrit à la main. Le CSS reste pour un espacement qui suit la taille du bloc (`em`, `cqh`) ou qui change avec la largeur d'écran, et pour une liste (`s-ul`).
- Pas de variable CSS globale à côté du thème. Si Naive UI n'a vraiment pas d'équivalent, comme pour les couleurs de la marque, on ajoute une clé au thème, déclarée dans `types/Theme.ts`. Une variable CSS reste possible à l'intérieur d'un composant, pour une valeur calculée ou réglée par son parent.
- Verre : `<glass-panel thickness="thin|thick|dense">`, jamais un `backdrop-filter` écrit à la main dans un composant. Plus il y a de texte à lire dessus, plus il est couvrant. `thin` suit la clé `glass` du thème : voile neutre, blanc en thème clair et noir en thème sombre, dont l'opacité garde le texte lisible sur n'importe quel fond.
- `scoped` toujours. Les classes partagées par plusieurs composants (`.s-button--link`) vivent dans `assets/`.
- Un `<style>` non scoped dans un composant ne sert qu'à cibler du contenu téléporté hors du composant (menu déroulant, modale), avec un commentaire qui le dit.
- `:deep()` sert dans les wrappers à ajuster l'intérieur d'un composant Naive UI. Ailleurs, c'est le signe qu'il manque une prop ou une variante au wrapper.
- Classes en kebab-case, imbriquées sous une classe racine au nom du composant (`.member-card .name`).
