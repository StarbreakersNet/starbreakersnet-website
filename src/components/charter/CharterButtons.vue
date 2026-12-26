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
import { BRAND, DANGER_BUTTON } from "@/assets/themes/naive.common";
import GlassPanel from "@/components/GlassPanel.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterSwatch from "@/components/charter/CharterSwatch.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import CharterPanel from "@/components/charter/CharterPanel.vue";
import SLi from "@/components/c/sLi.vue";
import SP from "@/components/c/sP.vue";
import SUl from "@/components/c/sUl.vue";
import { APP_ITEMS } from "@/models/AppItem";
import { SLIDE_ITEMS } from "@/models/SlideItem";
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

const exampleGame = SLIDE_ITEMS.find(slide => slide.id === "gta-online")!;
const exampleApp = APP_ITEMS.find(app => app.id === "discord")!;

const BRAND_COLORS = { bodyColor: BRAND.brandDeepColor };
const GAME_COLORS = getSlideColors(exampleGame.color);
const APP_COLORS = getSlideColors(getPanelColor(exampleApp.color));
</script>

<template>
  <charter-chapter class="charter-buttons" title="Boutons">
    <charter-topic title="Les quatre familles">
      <template #intro>
        <s-p>On choisit un bouton par ce qu'il fait, pas par sa couleur.</s-p>
        <s-p>
          <strong>Un seul bouton principal par écran.</strong>
          S'il y en a deux, c'est qu'il faut en rétrograder un.
        </s-p>
        <s-p>Un bouton commence par un verbe : Rejoindre, Enregistrer, Ouvrir Discord.</s-p>
        <s-p>Hauteur : 50 px, 44 px au minimum. Coins entièrement ronds.</s-p>
      </template>
      <s-ul align-text class="families">
        <s-card class="family" tag="li">
          <s-button type="primary">
            <template #icon><icon-device-floppy /></template>
            Enregistrer
          </s-button>
          <div>
            <strong>Principal</strong>
            <s-p>Ce que la personne est venue faire.</s-p>
          </div>
        </s-card>
        <s-card class="family" tag="li">
          <s-button secondary>
            <template #icon><icon-external-link /></template>
            En savoir plus
          </s-button>
          <div>
            <strong>Secondaire</strong>
            <s-p>
              Une autre possibilité, ou un retour en arrière. Translucide : il prend la couleur de
              ce qu'il y a derrière.
            </s-p>
          </div>
        </s-card>
        <s-card class="family" tag="li">
          <s-button link>Mot de passe oublié ?</s-button>
          <div>
            <strong>Discret</strong>
            <s-p>Une action rare, dans un texte ou sous un formulaire.</s-p>
          </div>
        </s-card>
        <s-card class="family" tag="li">
          <s-button :bordered="false" type="error">Supprimer définitivement</s-button>
          <div>
            <strong>Danger</strong>
            <s-p>
              Ce qui ne se rattrape pas. Rouge plein dans la confirmation, contour rouge dans la
              page.
            </s-p>
          </div>
        </s-card>
      </s-ul>
    </charter-topic>

    <charter-topic title="Le bouton selon le contexte">
      <template #intro>
        <s-p>
          Le contexte, c'est ce qu'il y a derrière le bouton. Il décide de la couleur du bouton
          principal.
        </s-p>
        <s-p>
          Le secondaire reste translucide. Le danger est un contour rouge dans la page, et devient
          plein dans la confirmation.
        </s-p>
      </template>
      <s-ul align-text class="contexts">
        <charter-panel :colors="BRAND_COLORS" class="context" tag="li" theme="dark">
          <s-flex :size="[28, 16]" justify="space-between" wrap>
            <span>
              <strong>Diapo Starbreakers, 404</strong>
              Accent, texte bordeaux
            </span>
            <s-flex :size="12" wrap>
              <s-button type="primary">
                <template #icon><icon-login2 /></template>
                Rejoindre
              </s-button>
              <s-button secondary>En savoir plus</s-button>
            </s-flex>
          </s-flex>
        </charter-panel>
        <charter-panel :colors="GAME_COLORS" class="context" tag="li" theme="dark">
          <s-flex :size="[28, 16]" justify="space-between" wrap>
            <span>
              <strong>Diapo d'un jeu</strong>
              Couleur vive de la diapo, texte blanc
            </span>
            <s-flex :size="12" wrap>
              <s-button type="primary">
                <template #icon><icon-shopping-cart /></template>
                Acheter
              </s-button>
              <s-button secondary>En savoir plus</s-button>
            </s-flex>
          </s-flex>
        </charter-panel>
        <charter-panel :colors="APP_COLORS" class="context" tag="li" theme="dark">
          <s-flex :size="[28, 16]" justify="space-between" wrap>
            <span>
              <strong>Diapo d'une app</strong>
              Couleur vive de l'app, texte blanc
            </span>
            <s-button type="primary">
              <template #icon><icon-external-link /></template>
              Ouvrir Discord
            </s-button>
          </s-flex>
        </charter-panel>
        <charter-panel class="context" tag="li" theme="dark">
          <s-flex :size="[28, 16]" justify="space-between" wrap>
            <span>
              <strong>Page, thème sombre</strong>
              Accent, texte bordeaux
            </span>
            <s-flex :size="12" wrap>
              <s-button type="primary">Se connecter</s-button>
              <s-button secondary>Annuler</s-button>
              <s-button ghost type="error">Supprimer</s-button>
            </s-flex>
          </s-flex>
        </charter-panel>
        <charter-panel class="context" tag="li" theme="light">
          <s-flex :size="[28, 16]" justify="space-between" wrap>
            <span>
              <strong>Page, thème clair</strong>
              Primaire, texte blanc
            </span>
            <s-flex :size="12" wrap>
              <s-button type="primary">Se connecter</s-button>
              <s-button secondary>Annuler</s-button>
              <s-button ghost type="error">Supprimer</s-button>
            </s-flex>
          </s-flex>
        </charter-panel>
        <s-li class="context photo">
          <s-flex :size="[28, 16]" justify="space-between" wrap>
            <span>
              <strong>Sur une photo</strong>
              Toujours dans une barre de verre
            </span>
            <glass-panel class="bar" thickness="thin">
              <s-flex :size="6">
                <s-button quaternary>
                  <template #icon><icon-photo /></template>
                  Fond d'écran
                </s-button>
                <s-button type="primary">
                  <template #icon><icon-check /></template>
                  Terminé
                </s-button>
              </s-flex>
            </glass-panel>
          </s-flex>
        </s-li>
      </s-ul>
    </charter-topic>

    <charter-topic title="Les états d'un bouton">
      <template #intro>
        <s-p>
          Ce sont ceux de Naive UI. Seule la couleur change : plus claire au survol, plus sombre
          quand on appuie, et une onde part du bouton principal au clic.
        </s-p>
        <s-p>Au clavier, le focus reprend la couleur du survol.</s-p>
        <s-p>Pendant un chargement, le texte reste et le bouton ne réagit plus.</s-p>
      </template>
      <s-flex :size="16" wrap>
        <s-button type="primary">Normal</s-button>
        <s-button disabled type="primary">Désactivé</s-button>
        <s-button loading type="primary">Chargement</s-button>
      </s-flex>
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
    list-style: none;
  }

  .family {
    margin: 0;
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
    margin: 0;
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
    padding: 0.4375rem;
    border-radius: v-bind("themeVars.borderRadiusLarge");
    text-shadow: none;
  }
}
</style>
