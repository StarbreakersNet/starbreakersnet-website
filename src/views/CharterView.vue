<script lang="ts" setup>
import { onMounted } from "vue";
import { useRoute } from "vue-router";
import CharterButtons from "@/components/charter/CharterButtons.vue";
import CharterCarousel from "@/components/charter/CharterCarousel.vue";
import CharterColors from "@/components/charter/CharterColors.vue";
import CharterComponents from "@/components/charter/CharterComponents.vue";
import CharterLogo from "@/components/charter/CharterLogo.vue";
import CharterMotion from "@/components/charter/CharterMotion.vue";
import CharterThemes from "@/components/charter/CharterThemes.vue";
import CharterTypography from "@/components/charter/CharterTypography.vue";

const CHAPTERS = [
  { id: "logo", title: "Logo", component: CharterLogo },
  { id: "couleurs", title: "Couleurs", component: CharterColors },
  { id: "typographie", title: "Typographie", component: CharterTypography },
  { id: "boutons", title: "Boutons", component: CharterButtons },
  { id: "composants", title: "Composants", component: CharterComponents },
  { id: "carrousel", title: "Carrousel", component: CharterCarousel },
  { id: "mouvement", title: "Mouvement", component: CharterMotion },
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
    <header class="cover">
      <div>
        <h1 class="title">Charte graphique</h1>
        <p class="lead">
          Une grande image, un menu d'apps comme sur une télé, et peu de choses autour.
        </p>
        <p class="edition">Starbreakers, version 1.0, décembre 2026</p>
      </div>
      <img alt="Logo des Starbreakers" class="logo" src="/logo/logo-jaune.svg" />
      <nav class="chapters">
        <a v-for="{ id, title } in CHAPTERS" :key="id" :href="`#${id}`" class="chapter">
          {{ title }}
        </a>
      </nav>
    </header>
    <ul class="principles">
      <li v-for="{ title, text } in PRINCIPLES" :key="title">
        <strong class="principle">{{ title }}</strong>
        {{ text }}
      </li>
    </ul>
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
  padding-bottom: 120px;
  overflow-x: clip;

  // Hauteur connue avant le chargement : un lien vers un chapitre tombe au bon endroit
  :deep(img[src^="/logo/"]) {
    aspect-ratio: 1;
  }

  .cover {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 40px;
    min-height: 100dvh;
    padding: 112px var(--page-margin) 40px;
    background: var(--brand-deep-color);
    color: #fff;
  }

  .title {
    max-width: 6em;
    font-size: clamp(3.5rem, 9vw, 8.75rem);
    font-weight: 700;
    line-height: 0.94;
    letter-spacing: -0.04em;
  }

  .lead {
    max-width: 24em;
    margin-top: 32px;
    font-size: clamp(1.1875rem, 1.7vw, 1.625rem);
    line-height: 1.4;
  }

  .edition {
    margin-top: 12px;
    color: #ebd6d2;
  }

  .logo {
    width: min(40vw, 62vh, 600px);
  }

  .chapters {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 0 20px;
  }

  .chapter {
    padding: 14px 0;
    border-top: 1px solid rgb(255 255 255 / 0.22);
    font-weight: 700;

    &:is(:hover, :focus-visible) {
      border-color: var(--brand-accent-color);
      color: var(--brand-accent-color);
    }
  }

  .principles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
    gap: 28px 32px;
    padding: 88px var(--page-margin) 0;
    list-style: none;
  }

  .principle {
    display: block;
    margin-bottom: 6px;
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
      width: min(64vw, 38vh);
    }

    .chapters {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}
</style>
