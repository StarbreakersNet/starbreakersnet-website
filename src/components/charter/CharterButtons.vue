<script lang="ts" setup>
import {
  IconCheck,
  IconDeviceFloppy,
  IconExternalLink,
  IconLogin2,
  IconPhoto,
  IconShoppingCart,
} from "@tabler/icons-vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterSwatch from "@/components/charter/CharterSwatch.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import HButton from "@/components/c/hButton.vue";
import HFlex from "@/components/c/hFlex.vue";
import HThemeProvider from "@/components/c/hThemeProvider.vue";
import { getPanelColor, getSlideColors } from "@/utils/slideColors";

const BUTTON_STATES = [
  { name: "Principal, thème sombre", theme: "theme-dark", variable: "--color-action" },
  { name: "Principal, thème clair", theme: "theme-light", variable: "--color-action" },
  { name: "Secondaire, thème sombre", theme: "theme-dark", variable: "--color-control" },
  { name: "Secondaire, thème clair", theme: "theme-light", variable: "--color-control" },
  { name: "Danger, confirmation", theme: "theme-light", variable: "--sb-danger" },
];

const GAME_COLORS = getSlideColors("#4a3929");
const APP_COLORS = getSlideColors(getPanelColor("#4650cf"));
</script>

<template>
  <charter-chapter class="charter-buttons" title="Boutons">
    <charter-topic title="Les quatre familles">
      <template #intro>
        <p>On choisit un bouton par ce qu'il fait, pas par sa couleur.</p>
        <p>
          <strong>Un seul bouton principal par écran.</strong>
          S'il y en a deux, c'est qu'il faut en rétrograder un.
        </p>
        <p>Un bouton commence par un verbe : Rejoindre, Enregistrer, Ouvrir Discord.</p>
        <p>Hauteur : 50 px, 44 px au minimum. Coins entièrement ronds.</p>
      </template>
      <ul class="families">
        <li class="family">
          <h-button type="primary">
            <template #icon><icon-device-floppy /></template>
            Enregistrer
          </h-button>
          <div>
            <strong>Principal</strong>
            <p>Ce que la personne est venue faire.</p>
          </div>
        </li>
        <li class="family">
          <h-button>
            <template #icon><icon-external-link /></template>
            En savoir plus
          </h-button>
          <div>
            <strong>Secondaire</strong>
            <p>
              Une autre possibilité, ou un retour en arrière. Translucide : il prend la couleur de
              ce qu'il y a derrière.
            </p>
          </div>
        </li>
        <li class="family">
          <h-button link>Mot de passe oublié ?</h-button>
          <div>
            <strong>Discret</strong>
            <p>Une action rare, dans un texte ou sous un formulaire.</p>
          </div>
        </li>
        <li class="family">
          <h-button type="error">Supprimer définitivement</h-button>
          <div>
            <strong>Danger</strong>
            <p>
              Ce qui ne se rattrape pas. Rouge plein dans la confirmation, contour rouge dans la
              page.
            </p>
          </div>
        </li>
      </ul>
    </charter-topic>

    <charter-topic title="Le bouton selon le contexte">
      <template #intro>
        <p>
          Le contexte, c'est ce qu'il y a derrière le bouton. Il décide de la couleur du bouton
          principal.
        </p>
        <p>
          Le secondaire reste translucide. Le danger est un contour rouge dans la page, et devient
          plein dans la confirmation.
        </p>
      </template>
      <ul class="contexts">
        <li class="context on-slide" style="--slide-color: var(--sb-primary-deep)">
          <span>
            <strong>Diapo Starbreakers, 404</strong>
            Accent, texte bordeaux
          </span>
          <h-flex :size="12" wrap>
            <h-button type="primary">
              <template #icon><icon-login2 /></template>
              Rejoindre
            </h-button>
            <h-button>En savoir plus</h-button>
          </h-flex>
        </li>
        <li :style="GAME_COLORS" class="context on-slide">
          <span>
            <strong>Diapo d'un jeu</strong>
            Couleur vive de la diapo, texte blanc
          </span>
          <h-flex :size="12" wrap>
            <h-button type="primary">
              <template #icon><icon-shopping-cart /></template>
              Acheter
            </h-button>
            <h-button>En savoir plus</h-button>
          </h-flex>
        </li>
        <li :style="APP_COLORS" class="context on-slide">
          <span>
            <strong>Diapo d'une app</strong>
            Couleur vive de l'app, texte blanc
          </span>
          <h-button type="primary">
            <template #icon><icon-external-link /></template>
            Ouvrir Discord
          </h-button>
        </li>
        <li>
          <h-theme-provider class="context" theme="dark">
            <span>
              <strong>Page, thème sombre</strong>
              Accent, texte bordeaux
            </span>
            <h-flex :size="12" wrap>
              <h-button type="primary">Se connecter</h-button>
              <h-button>Annuler</h-button>
              <h-button ghost type="error">Supprimer</h-button>
            </h-flex>
          </h-theme-provider>
        </li>
        <li>
          <h-theme-provider class="context" theme="light">
            <span>
              <strong>Page, thème clair</strong>
              Primaire, texte blanc
            </span>
            <h-flex :size="12" wrap>
              <h-button type="primary">Se connecter</h-button>
              <h-button>Annuler</h-button>
              <h-button ghost type="error">Supprimer</h-button>
            </h-flex>
          </h-theme-provider>
        </li>
        <li class="context photo">
          <span>
            <strong>Sur une photo</strong>
            Toujours dans une barre de verre
          </span>
          <div class="bar glass glass--thick">
            <h-button quaternary>
              <template #icon><icon-photo /></template>
              Fond d'écran
            </h-button>
            <h-button type="primary">
              <template #icon><icon-check /></template>
              Terminé
            </h-button>
          </div>
        </li>
      </ul>
    </charter-topic>

    <charter-topic title="Les états d'un bouton">
      <template #intro>
        <p>
          Seule la couleur change : plus claire au survol, plus sombre quand on appuie. Le bouton ne
          bouge pas et ne change pas de taille.
        </p>
        <p>Au clavier, le focus reprend la couleur du survol, avec un contour en plus.</p>
        <p>Pendant un chargement, le texte reste et le bouton ne réagit plus.</p>
      </template>
      <h-flex :size="16" wrap>
        <h-button type="primary">Normal</h-button>
        <h-button class="focused" type="primary">Focus clavier</h-button>
        <h-button disabled type="primary">Désactivé</h-button>
        <h-button loading type="primary">Chargement</h-button>
      </h-flex>
      <charter-table :columns="['Bouton', 'Normal', 'Survol', 'Appuyé']">
        <tr v-for="{ name, theme, variable } in BUTTON_STATES" :key="name">
          <td>{{ name }}</td>
          <td v-for="state in ['', '-hover', '-pressed']" :key="state">
            <span :class="theme" class="state">
              <charter-swatch :color="`var(${variable}${state})`" />
            </span>
          </td>
        </tr>
      </charter-table>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-buttons {
  .families,
  .contexts {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    padding: 0;
    list-style: none;
  }

  .family {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    align-items: center;
    justify-items: start;
    gap: 20px 32px;
    padding: 26px 30px;
    border-radius: 28px;
    background: var(--color-surface);

    @media (max-width: variables.$sn-phone) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .context {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px 28px;
    padding: 20px 20px 20px 28px;
    border-radius: var(--radius-card);

    &.on-slide {
      background: var(--slide-color);
    }

    &.photo {
      background: #6f3d2c url("/games/gta/gta_characters.png") center 20% / cover;
      color: #fff;
      text-shadow: 0 1px 8px rgb(0 0 0 / 0.8);
    }

    strong {
      display: block;
      font-size: 18px;
    }
  }

  .bar {
    display: flex;
    gap: 6px;
    padding: 7px;
    border-radius: var(--radius-card);
    text-shadow: none;

    .n-button {
      --n-height: 48px;
      --n-padding: 0 16px;
    }
  }

  .focused {
    outline: 3px solid var(--color-focus);
    outline-offset: 3px;
  }

  .state {
    display: inline-block;
    padding: 8px 16px 8px 8px;
    border-radius: 17px;
  }
}
</style>
