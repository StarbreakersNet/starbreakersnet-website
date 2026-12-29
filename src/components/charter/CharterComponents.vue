<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import {
  IconCheck,
  IconDownload,
  IconExternalLink,
  IconHome,
  IconKey,
  IconLogin2,
  IconLogout,
  IconMail,
  IconMoon,
  IconPencil,
  IconPhoto,
  IconPlus,
  IconRotate2,
  IconShoppingCart,
  IconSun,
  IconTrash,
  IconUser,
} from "@tabler/icons-vue";
import GlassPanel from "@/components/GlassPanel.vue";
import AppIcon from "@/components/AppIcon.vue";
import AppTile from "@/components/AppTile.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterFigure from "@/components/charter/CharterFigure.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import CharterPanel from "@/components/charter/CharterPanel.vue";
import SP from "@/components/c/sP.vue";
import type { AppItem } from "@/models/AppItem";
import { useCatalogStore } from "@/stores/catalog";

const themeVars = useThemeVars();

const THEMES = [
  { id: "dark", name: "Thème sombre" },
  { id: "light", name: "Thème clair" },
] as const;

const SHAPES = [
  { name: "Champ", rule: "50 px de haut, coins de 18 px" },
  {
    name: "Groupe de champs",
    rule: "Coins de 32 px, 28 px de marge",
  },
  { name: "Panneau", rule: "Coins de 40 px, 446 px de large, centré sur l'écran flouté" },
  { name: "Message", rule: "Coins de 22 px, une action au plus" },
];

const TILE_RULES = [
  {
    name: "Le format",
    rule: "Rectangle 5:3, coins de 20 px. Sur téléphone : carré de 60 px, nom en dessous",
  },
  {
    name: "Le fond",
    rule: "Éclairé en haut à gauche, puis la couleur de l'app à partir de 62 %",
  },
  {
    name: "Le menu",
    rule: "Cinq tuiles sur une plaque de verre. À partir de la sixième, elles sont en dessous, sans verre, et le menu défile par-dessus le carrousel",
  },
  {
    name: "Une nouvelle app",
    rule: "Un nom court, une couleur, et son icône en blanc, découpée en trois niveaux au plus",
  },
];

const ICON_LEVELS = [
  { id: "far", name: "Niveau 1 : le plus loin" },
  { id: "middle", name: "Niveau 2" },
  { id: "near", name: "Niveau 3 : le plus près" },
  { id: "all", name: "Ensemble" },
];

// Ses trois niveaux se voient sur sa propre couleur
const EXAMPLE_APP: AppItem = {
  id: "miroar",
  name: "Miroar",
  description: "",
  actionLabel: "",
  routeName: null,
  externalLink: null,
  color: "#9a19a9",
  highlight: "#d946ef",
  icon: null,
};

const GLASSES = [
  {
    id: "thin",
    name: "Fin",
    usage: "En-tête, menu de l'accueil, widgets et barre de Buroh",
    dark: "Noir à 10 %",
    light: "Blanc à 35 %",
    blur: "16 px",
  },
  {
    id: "thick",
    name: "Épais",
    usage: "Panneaux, menu du profil, barres",
    dark: "Bordeaux noir à 72 %",
    light: "Blanc à 82 %",
    blur: "30 px",
  },
  {
    id: "dense",
    name: "Très épais",
    usage: "Formulaire de connexion",
    dark: "Bordeaux à 84 %",
    light: "Blanc à 90 %",
    blur: "Écran flouté derrière",
  },
] as const;

const ICONS = [
  IconUser,
  IconKey,
  IconMail,
  IconLogin2,
  IconLogout,
  IconDownload,
  IconShoppingCart,
  IconExternalLink,
  IconPencil,
  IconTrash,
  IconCheck,
  IconPhoto,
  IconPlus,
  IconRotate2,
  IconHome,
  IconSun,
  IconMoon,
];

const MEDIA_RULES = [
  {
    name: "L'image de fond",
    rule: "16:9, au moins 2560 × 1440. L'essentiel est dans les deux tiers du haut : le bas passe sous le menu",
  },
  {
    name: "Le sujet",
    rule: "PNG ou WebP détouré, au moins 1400 px de haut. Il peut être coupé en bas, jamais sur les côtés",
  },
  {
    name: "La vidéo",
    rule: "Même cadrage, sans son, en boucle, 10 à 20 s. Une image fixe la remplace si les animations sont réduites",
  },
];

const catalog = useCatalogStore();
</script>

<template>
  <charter-chapter class="charter-components" title="Composants">
    <charter-topic title="Champs et messages">
      <template #intro>
        <s-p>
          Le libellé est au-dessus du champ, toujours visible. Pas de texte gris à l'intérieur à la
          place du libellé.
        </s-p>
        <s-p>
          <strong>Le champ actif se soulève</strong>
          : il grossit un peu, avec une ombre et un halo de la couleur principale.
        </s-p>
        <s-p>L'aide tient en une ligne sous le champ. Une erreur dit comment la corriger.</s-p>
        <s-p>Un message dit ce qui se passe, puis propose la suite dans le même cadre.</s-p>
      </template>
      <div class="themes">
        <charter-panel
          v-for="theme in THEMES"
          :key="theme.id"
          :theme="theme.id"
          class="theme-panel">
          <strong>{{ theme.name }}</strong>
          <div class="fields">
            <s-form-item label="Au repos" label-placement="top">
              <s-input default-value="Camille" />
            </s-form-item>
            <s-form-item label="Désactivé" label-placement="top">
              <s-input default-value="Camille" disabled placeholder="" />
            </s-form-item>
            <s-form-item
              class="wide"
              feedback="Il manque la fin de l'adresse"
              label="En erreur"
              label-placement="top"
              validation-status="error">
              <s-input default-value="camille@exemple" />
            </s-form-item>
          </div>
          <s-alert title="Votre adresse n'est pas encore confirmée" type="warning">
            <s-p class="alert-text">Lien perdu ou expiré ?</s-p>
            <s-button secondary size="small">Renvoyer le mail</s-button>
          </s-alert>
        </charter-panel>
      </div>
      <dl class="rules">
        <div v-for="{ name, rule } in SHAPES" :key="name">
          <dt>{{ name }}</dt>
          <dd>{{ rule }}</dd>
        </div>
      </dl>
    </charter-topic>

    <charter-topic title="Tuiles et menu">
      <template #intro>
        <s-p>
          Une tuile, c'est une app : sa couleur et son icône. Au fond, la même icône en aplat, très
          grande et presque effacée. Son nom est en dessous sur téléphone. Sur ordinateur, il
          n'apparaît que sous les tuiles sans diapo, quand on les vise.
        </s-p>
        <s-p>
          Devant, l'icône est découpée en trois morceaux au plus. Quand on vise la tuile, chacun se
          décale selon sa profondeur : c'est ce qui crée la perspective.
        </s-p>
      </template>
      <div class="menu">
        <glass-panel class="tiles" thickness="thin">
          <s-flex :size="14" justify="space-between">
            <app-tile v-for="app in catalog.apps.slice(0, 5)" :key="app.id" :app />
          </s-flex>
        </glass-panel>
      </div>
      <div class="figures">
        <charter-figure
          v-for="level in ICON_LEVELS"
          :key="level.id"
          :background="EXAMPLE_APP.color"
          :title="level.name">
          <app-icon :app="EXAMPLE_APP" :class="level.id" class="split-icon" />
        </charter-figure>
      </div>
      <dl class="rules">
        <div v-for="{ name, rule } in TILE_RULES" :key="name">
          <dt>{{ name }}</dt>
          <dd>{{ rule }}</dd>
        </div>
      </dl>
    </charter-topic>

    <charter-topic title="Le verre">
      <template #intro>
        <s-p>
          Le verre laisse deviner l'image. Son épaisseur dépend de ce qu'on doit lire dessus.
          <strong>Plus il y a de texte, plus il est couvrant.</strong>
        </s-p>
        <s-p>
          Le premier est neutre : il éclaircit l'image en thème clair, il l'assombrit en thème
          sombre, sans lui donner de couleur.
        </s-p>
        <s-p>Le bord est éclairé par le haut et par le bas. Pas de contour gris.</s-p>
      </template>
      <div class="glasses">
        <img alt="" class="picture" src="/games/gta/gta_characters.png" />
        <glass-panel v-for="{ id, name, usage } in GLASSES" :key="id" :thickness="id" class="pane">
          <strong>{{ name }}</strong>
          <span>{{ usage }}</span>
        </glass-panel>
      </div>
      <charter-table :columns="['Verre', 'Sert à', 'Sombre', 'Clair', 'Flou']">
        <tr v-for="{ id, name, usage, dark, light, blur } in GLASSES" :key="id">
          <td>{{ name }}</td>
          <td>{{ usage }}</td>
          <td class="wide">{{ dark }}</td>
          <td>{{ light }}</td>
          <td>{{ blur }}</td>
        </tr>
      </charter-table>
    </charter-topic>

    <charter-topic title="Icônes et images">
      <template #intro>
        <s-p>
          <strong>Les icônes</strong>
          viennent de Tabler. En contour dans l'interface, avec un trait de 2 px. Pleines dans les
          grandes illustrations.
        </s-p>
        <s-p>Une icône mesure 1,35 fois son texte, soit 23 px dans un bouton.</s-p>
        <s-p>
          <strong>Les images</strong>
          sont les visuels officiels des jeux, sans texte ni logo incrusté. Elles gardent leurs
          couleurs : pas de filtre, pas de voile sur toute l'image.
        </s-p>
      </template>
      <div class="icons">
        <span v-for="(icon, index) in ICONS" :key="index" class="icon">
          <component :is="icon" />
        </span>
      </div>
      <dl class="rules">
        <div v-for="{ name, rule } in MEDIA_RULES" :key="name">
          <dt>{{ name }}</dt>
          <dd>{{ rule }}</dd>
        </div>
      </dl>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-components {
  .themes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(21.25rem, 100%), 1fr));
    gap: 1.25rem;
  }

  .theme-panel {
    padding: 1.75rem;
  }

  .fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 1.25rem;
    margin-top: 1.125rem;

    .wide {
      grid-column: 1 / -1;
    }
  }

  .alert-text {
    margin-bottom: 0.75rem;
  }

  .rules {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(12.5rem, 100%), 1fr));
    gap: 1.5rem 1.25rem;

    dt {
      font-weight: 700;
    }

    dd {
      font-size: 1rem;
      line-height: 1.45;
      color: v-bind("themeVars.textColor3");
    }
  }

  .menu {
    padding: clamp(1rem, 3vw, 2.25rem);
    border-radius: v-bind("themeVars.borderRadiusLarge");
    background: linear-gradient(
      155deg,
      v-bind("themeVars.brandPrimaryColor"),
      v-bind("themeVars.brandDeepColor") 60%
    );
    overflow-x: auto;
  }

  .tiles {
    min-width: max-content;
    padding: 1rem;
    border-radius: 2.125rem;
    color: #fff;

    .app-tile {
      flex: none;
      width: 9.375rem;
    }
  }

  .figures {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1.25rem;
    --figure-height: 10.625rem;

    @media (max-width: variables.$sn-phone) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .split-icon {
    font-size: 6.5rem;

    &.far :deep(.level:not(.level-1)),
    &.middle :deep(.level:not(.level-2)),
    &.near :deep(.level:not(.level-3)) {
      display: none;
    }
  }

  .glasses {
    position: relative;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(11.25rem, 100%), 1fr));
    gap: 1rem;
    padding: 1.75rem;
    border-radius: v-bind("themeVars.borderRadiusLarge");
    background: #6f3d2c;
  }

  .picture {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: cover;
  }

  .pane {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-height: 9.375rem;
    padding: 1.25rem 1.5rem;
    border-radius: 1.75rem;

    strong {
      font-size: 1.25rem;
    }

    span {
      font-size: 1rem;
      line-height: 1.4;
    }
  }

  .icons {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(4.25rem, 1fr));
    gap: 0.75rem;
  }

  .icon {
    display: grid;
    place-items: center;
    height: 4.25rem;
    border-radius: 1.25rem;
    background: v-bind("themeVars.cardColor");
    font-size: 1.4375rem;
  }
}
</style>
