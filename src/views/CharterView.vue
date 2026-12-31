<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { onMounted } from "vue";
import { useRoute } from "vue-router";
import SAnchor from "@/components/c/sAnchor.vue";
import SAnchorLink from "@/components/c/sAnchorLink.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import SLi from "@/components/c/sLi.vue";
import SP from "@/components/c/sP.vue";
import SUl from "@/components/c/sUl.vue";
import SH1 from "@/components/c/sH1.vue";
import CharterButtons from "@/components/charter/CharterButtons.vue";
import CharterCarousel from "@/components/charter/CharterCarousel.vue";
import CharterColors from "@/components/charter/CharterColors.vue";
import CharterComponents from "@/components/charter/CharterComponents.vue";
import CharterAnimations from "@/components/charter/CharterAnimations.vue";
import CharterGestures from "@/components/charter/CharterGestures.vue";
import CharterLogo from "@/components/charter/CharterLogo.vue";
import CharterMotion from "@/components/charter/CharterMotion.vue";
import CharterThemes from "@/components/charter/CharterThemes.vue";
import CharterTypography from "@/components/charter/CharterTypography.vue";

const themeVars = useThemeVars();

const CHAPTERS = [
  { id: "logo", title: "Logo", component: CharterLogo },
  { id: "couleurs", title: "Couleurs", component: CharterColors },
  { id: "typographie", title: "Typographie", component: CharterTypography },
  { id: "boutons", title: "Boutons", component: CharterButtons },
  { id: "composants", title: "Composants", component: CharterComponents },
  { id: "carrousel", title: "Carrousel", component: CharterCarousel },
  { id: "mouvement", title: "Mouvement", component: CharterMotion },
  { id: "gestes", title: "Gestes du logo", component: CharterGestures },
  { id: "animations", title: "Animations du logo", component: CharterAnimations },
  { id: "themes", title: "Thèmes", component: CharterThemes },
];

const PRINCIPLES = [
  {
    title: "L'image d'abord.",
    text: "Rien ne la mange : ni cadre, ni panneau posé dessus.",
  },
  {
    title: "Le bordeaux est chez lui, le jaune agit.",
    text: "Le jaune montre où cliquer, il ne décore pas.",
  },
  {
    title: "Le logo se fait désirer.",
    text: "On le voit peu, mais en grand.",
  },
  {
    title: "Tout bouge dans le même sens.",
    text: "L'écran, le texte et l'anneau suivent la même direction.",
  },
];

const route = useRoute();

// Lien direct vers un chapitre : la page n'existait pas encore quand le navigateur l'a cherché
onMounted(() => {
  if (route.hash) {
    document.getElementById(route.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }
});
</script>

<template>
  <main class="charter-view">
    <s-theme-provider class="cover" tag="header" theme="dark">
      <div>
        <s-h1 class="title">Charte graphique</s-h1>
        <s-p class="lead">
          Une grande image, un menu d'apps comme sur une télé, et peu de choses autour.
        </s-p>
        <s-p class="edition" depth="3">Starbreakers, version 1.1, décembre 2026</s-p>
      </div>
      <img alt="Logo des Starbreakers" class="logo" src="/logo/logo-jaune.svg" />
      <s-anchor :show-background="false" :show-rail="false" class="chapters">
        <s-anchor-link
          v-for="{ id, title } in CHAPTERS"
          :key="id"
          :href="`#${id}`"
          :title="title" />
      </s-anchor>
    </s-theme-provider>
    <s-ul class="principles">
      <s-li v-for="{ title, text } in PRINCIPLES" :key="title" class="item">
        <strong class="principle">{{ title }}</strong>
        {{ text }}
      </s-li>
    </s-ul>
    <component
      :is="chapter.component"
      v-for="chapter in CHAPTERS"
      :id="chapter.id"
      :key="chapter.id" />
  </main>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-view {
  padding-bottom: 7.5rem;
  overflow-x: clip;

  // Hauteur connue avant le chargement : un lien vers un chapitre tombe au bon endroit
  :deep(img[src^="/logo/"]) {
    aspect-ratio: 1;
  }

  .cover {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 2.5rem;
    min-height: 100svh;
    padding: 7rem v-bind("themeVars.pageMargin") 2.5rem;
    background: v-bind("themeVars.brandDeepColor");
  }

  .title {
    max-width: 6em;
    font-size: clamp(3.5rem, 9vw, 8.75rem);
    line-height: 0.94;
  }

  .lead {
    max-width: 24em;
    margin-top: 2rem;
    font-size: clamp(1.1875rem, 1.7vw, 1.625rem);
    line-height: 1.4;
  }

  .edition {
    margin-top: 0.75rem;
  }

  .logo {
    width: min(40vw, 62svh, 37.5rem);
  }

  .chapters {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: repeat(auto-fit, minmax(8.125rem, 1fr));
    align-items: end;
    gap: 0 1.25rem;
  }

  .principles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
    gap: 1.75rem 2rem;
    padding: 5.5rem v-bind("themeVars.pageMargin") 0;
    list-style: none;
  }

  .item {
    margin: 0;
  }

  .principle {
    display: block;
    margin-bottom: 0.375rem;
    font-size: 1.375rem;
    line-height: 1.25;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  @media (max-width: variables.$sn-tablet) {
    .cover {
      grid-template-columns: minmax(0, 1fr);
      align-content: space-between;
    }

    .logo {
      order: -1;
      width: min(64vw, 38svh);
    }

    .chapters {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: variables.$sn-phone) {
    padding-top: 5rem;

    .cover {
      min-height: calc(100svh - 6.5rem);
      margin: 0 0.875rem;
      padding: 2rem 1.375rem;
      border-radius: v-bind("themeVars.borderRadiusLarge");
    }
  }
}
</style>
