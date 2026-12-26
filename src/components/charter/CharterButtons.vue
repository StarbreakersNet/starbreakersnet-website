<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import {
  IconCheck,
  IconDeviceFloppy,
  IconExternalLink,
  IconLogin2,
  IconPhoto,
  IconShoppingCart,
} from "@tabler/icons-vue";
import { DANGER_BUTTON } from "@/assets/themes/naive.common";
import GlassPanel from "@/components/GlassPanel.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterSwatch from "@/components/charter/CharterSwatch.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import HButton from "@/components/c/hButton.vue";
import HCard from "@/components/c/hCard.vue";
import HFlex from "@/components/c/hFlex.vue";
import CharterPanel from "@/components/charter/CharterPanel.vue";
import HP from "@/components/c/hP.vue";
import type { ThemeType } from "@/types/User";
import { getThemeColors } from "@/utils/naiveTheme";
import { getPanelColor, getSlideColors } from "@/utils/slideColors";

const themeVars = useThemeVars();

interface StateRow {
  name: string;
  theme: ThemeType;
  /** Au repos, au survol, appuyé */
  colors: (string | undefined)[];
}

function getPrimaryStates(theme: ThemeType) {
  const { primaryColor, primaryColorHover, primaryColorPressed } = getThemeColors(theme);

  return [primaryColor, primaryColorHover, primaryColorPressed];
}

function getSecondaryStates(theme: ThemeType) {
  const { buttonColor2, buttonColor2Hover, buttonColor2Pressed } = getThemeColors(theme);

  return [buttonColor2, buttonColor2Hover, buttonColor2Pressed];
}

const STATE_ROWS: StateRow[] = [
  { name: "Principal, thème sombre", theme: "dark", colors: getPrimaryStates("dark") },
  { name: "Principal, thème clair", theme: "light", colors: getPrimaryStates("light") },
  { name: "Secondaire, thème sombre", theme: "dark", colors: getSecondaryStates("dark") },
  { name: "Secondaire, thème clair", theme: "light", colors: getSecondaryStates("light") },
  {
    name: "Danger, confirmation",
    theme: "light",
    colors: [DANGER_BUTTON.color, DANGER_BUTTON.hover, DANGER_BUTTON.pressed],
  },
];

const BRAND_COLORS = { bodyColor: "#4c0404" };
const GAME_COLORS = getSlideColors("#4a3929");
const APP_COLORS = getSlideColors(getPanelColor("#4650cf"));
</script>

<template>
  <charter-chapter class="charter-buttons" title="Boutons">
    <charter-topic title="Les quatre familles">
      <template #intro>
        <h-p>On choisit un bouton par ce qu'il fait, pas par sa couleur.</h-p>
        <h-p>
          <strong>Un seul bouton principal par écran.</strong>
          S'il y en a deux, c'est qu'il faut en rétrograder un.
        </h-p>
        <h-p>Un bouton commence par un verbe : Rejoindre, Enregistrer, Ouvrir Discord.</h-p>
        <h-p>Hauteur : 50 px, 44 px au minimum. Coins entièrement ronds.</h-p>
      </template>
      <ul class="families">
        <h-card class="family" tag="li">
          <h-button type="primary">
            <template #icon><icon-device-floppy /></template>
            Enregistrer
          </h-button>
          <div>
            <strong>Principal</strong>
            <h-p>Ce que la personne est venue faire.</h-p>
          </div>
        </h-card>
        <h-card class="family" tag="li">
          <h-button secondary>
            <template #icon><icon-external-link /></template>
            En savoir plus
          </h-button>
          <div>
            <strong>Secondaire</strong>
            <h-p>
              Une autre possibilité, ou un retour en arrière. Translucide : il prend la couleur de
              ce qu'il y a derrière.
            </h-p>
          </div>
        </h-card>
        <h-card class="family" tag="li">
          <h-button link>Mot de passe oublié ?</h-button>
          <div>
            <strong>Discret</strong>
            <h-p>Une action rare, dans un texte ou sous un formulaire.</h-p>
          </div>
        </h-card>
        <h-card class="family" tag="li">
          <h-button :bordered="false" type="error">Supprimer définitivement</h-button>
          <div>
            <strong>Danger</strong>
            <h-p>
              Ce qui ne se rattrape pas. Rouge plein dans la confirmation, contour rouge dans la
              page.
            </h-p>
          </div>
        </h-card>
      </ul>
    </charter-topic>

    <charter-topic title="Le bouton selon le contexte">
      <template #intro>
        <h-p>
          Le contexte, c'est ce qu'il y a derrière le bouton. Il décide de la couleur du bouton
          principal.
        </h-p>
        <h-p>
          Le secondaire reste translucide. Le danger est un contour rouge dans la page, et devient
          plein dans la confirmation.
        </h-p>
      </template>
      <ul class="contexts">
        <charter-panel :colors="BRAND_COLORS" class="context" tag="li" theme="dark">
          <span>
            <strong>Diapo Starbreakers, 404</strong>
            Accent, texte bordeaux
          </span>
          <h-flex :size="12" wrap>
            <h-button type="primary">
              <template #icon><icon-login2 /></template>
              Rejoindre
            </h-button>
            <h-button secondary>En savoir plus</h-button>
          </h-flex>
        </charter-panel>
        <charter-panel :colors="GAME_COLORS" class="context" tag="li" theme="dark">
          <span>
            <strong>Diapo d'un jeu</strong>
            Couleur vive de la diapo, texte blanc
          </span>
          <h-flex :size="12" wrap>
            <h-button type="primary">
              <template #icon><icon-shopping-cart /></template>
              Acheter
            </h-button>
            <h-button secondary>En savoir plus</h-button>
          </h-flex>
        </charter-panel>
        <charter-panel :colors="APP_COLORS" class="context" tag="li" theme="dark">
          <span>
            <strong>Diapo d'une app</strong>
            Couleur vive de l'app, texte blanc
          </span>
          <h-button type="primary">
            <template #icon><icon-external-link /></template>
            Ouvrir Discord
          </h-button>
        </charter-panel>
        <charter-panel class="context" tag="li" theme="dark">
          <span>
            <strong>Page, thème sombre</strong>
            Accent, texte bordeaux
          </span>
          <h-flex :size="12" wrap>
            <h-button type="primary">Se connecter</h-button>
            <h-button secondary>Annuler</h-button>
            <h-button ghost type="error">Supprimer</h-button>
          </h-flex>
        </charter-panel>
        <charter-panel class="context" tag="li" theme="light">
          <span>
            <strong>Page, thème clair</strong>
            Primaire, texte blanc
          </span>
          <h-flex :size="12" wrap>
            <h-button type="primary">Se connecter</h-button>
            <h-button secondary>Annuler</h-button>
            <h-button ghost type="error">Supprimer</h-button>
          </h-flex>
        </charter-panel>
        <li class="context photo">
          <span>
            <strong>Sur une photo</strong>
            Toujours dans une barre de verre
          </span>
          <glass-panel class="bar" thickness="thick">
            <h-button quaternary>
              <template #icon><icon-photo /></template>
              Fond d'écran
            </h-button>
            <h-button type="primary">
              <template #icon><icon-check /></template>
              Terminé
            </h-button>
          </glass-panel>
        </li>
      </ul>
    </charter-topic>

    <charter-topic title="Les états d'un bouton">
      <template #intro>
        <h-p>
          Ce sont ceux de Naive UI. Seule la couleur change : plus claire au survol, plus sombre
          quand on appuie, et une onde part du bouton principal au clic.
        </h-p>
        <h-p>Au clavier, le focus reprend la couleur du survol.</h-p>
        <h-p>Pendant un chargement, le texte reste et le bouton ne réagit plus.</h-p>
      </template>
      <h-flex :size="16" wrap>
        <h-button type="primary">Normal</h-button>
        <h-button disabled type="primary">Désactivé</h-button>
        <h-button loading type="primary">Chargement</h-button>
      </h-flex>
      <charter-table :columns="['Bouton', 'Normal', 'Survol', 'Appuyé']">
        <tr v-for="{ name, theme, colors } in STATE_ROWS" :key="name">
          <td>{{ name }}</td>
          <td v-for="(color, index) in colors" :key="index">
            <charter-swatch :color="color ?? ''" :theme />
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
    gap: 0.875rem;
    padding: 0;
    list-style: none;
  }

  .family > :deep(.n-card__content) {
    display: grid;
    grid-template-columns: 16.25rem minmax(0, 1fr);
    align-items: center;
    justify-items: start;
    gap: 1.25rem 2rem;

    @media (max-width: variables.$sn-phone) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .context {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 1.75rem;
    padding: 1.25rem 1.25rem 1.25rem 1.75rem;

    &.photo {
      border-radius: v-bind("themeVars.borderRadiusLarge");
      background: #6f3d2c url("/games/gta/gta_characters.png") center 20% / cover;
      color: #fff;
      text-shadow: 0 1px 8px rgb(0 0 0 / 0.8);
    }

    strong {
      display: block;
      font-size: 1.125rem;
    }
  }

  .bar {
    display: flex;
    gap: 0.375rem;
    padding: 0.4375rem;
    border-radius: v-bind("themeVars.borderRadiusLarge");
    text-shadow: none;
  }
}
</style>
