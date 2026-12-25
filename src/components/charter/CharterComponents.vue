<script lang="ts" setup>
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
import AppIcon from "@/components/AppIcon.vue";
import AppTile from "@/components/AppTile.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterFigure from "@/components/charter/CharterFigure.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import HAlert from "@/components/c/hAlert.vue";
import HButton from "@/components/c/hButton.vue";
import HFormItem from "@/components/c/hFormItem.vue";
import HInput from "@/components/c/hInput.vue";
import HThemeProvider from "@/components/c/hThemeProvider.vue";
import { useCatalogStore } from "@/stores/catalog";

const THEMES = [
  { id: "dark", name: "Thème sombre" },
  { id: "light", name: "Thème clair" },
] as const;

const SHAPES = [
  { name: "Champ", rule: "54 px de haut, coins de 18 px, bordure de 1,5 px" },
  {
    name: "Groupe de champs",
    rule: "Coins de 32 px, 28 px de marge, 22 px entre les lignes",
  },
  { name: "Panneau", rule: "Coins de 40 px, 468 px de large, centré sur l'écran flouté" },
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
    rule: "Cinq tuiles sur une plaque de verre. À partir de la sixième, elles vont dans le tiroir",
  },
  {
    name: "Une nouvelle app",
    rule: "Un nom court, une couleur, et son icône découpée en trois niveaux. Sans icône : le carré provisoire et l'initiale",
  },
];

const ICON_LEVELS = [
  { id: "far", name: "Niveau 1 : le plus loin" },
  { id: "middle", name: "Niveau 2" },
  { id: "near", name: "Niveau 3 : le plus près" },
  { id: "all", name: "Ensemble" },
];

const GLASSES = [
  {
    id: "thin",
    name: "Fin",
    usage: "Plaque du menu, sous les tuiles",
    dark: "Blanc à 10 %",
    light: "Blanc à 32 %",
    blur: "6 px",
  },
  {
    id: "medium",
    name: "Moyen",
    usage: "Widgets de Buroh",
    dark: "Noir à 60 % sur une photo, 36 % sur une couleur",
    light: "Blanc à 86 %",
    blur: "20 px",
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
];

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
        <p>
          Le libellé est au-dessus du champ, toujours visible. Pas de texte gris à l'intérieur à la
          place du libellé.
        </p>
        <p>
          <strong>Le champ actif devient blanc</strong>
          et grossit un peu : on sait où l'on écrit, même de loin.
        </p>
        <p>L'aide tient en une ligne sous le champ. Une erreur dit comment la corriger.</p>
        <p>Un message dit ce qui se passe, puis propose la suite dans le même cadre.</p>
      </template>
      <div class="themes">
        <h-theme-provider
          v-for="theme in THEMES"
          :key="theme.id"
          :theme="theme.id"
          class="theme-panel">
          <strong>{{ theme.name }}</strong>
          <div class="fields">
            <h-form-item label="Au repos" label-placement="top">
              <h-input :aria-label="`Au repos, ${theme.name}`" default-value="Camille" />
            </h-form-item>
            <h-form-item label="Désactivé" label-placement="top">
              <h-input
                :aria-label="`Désactivé, ${theme.name}`"
                default-value="Camille"
                disabled
                placeholder="" />
            </h-form-item>
            <h-form-item
              class="wide"
              feedback="Il manque la fin de l'adresse"
              label="En erreur"
              label-placement="top"
              validation-status="error">
              <h-input :aria-label="`En erreur, ${theme.name}`" default-value="camille@exemple" />
            </h-form-item>
          </div>
          <h-alert title="Votre adresse n'est pas encore confirmée" type="warning">
            <p class="alert-text">Lien perdu ou expiré ?</p>
            <h-button size="small">Renvoyer le mail</h-button>
          </h-alert>
        </h-theme-provider>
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
        <p>
          Une tuile, c'est une app : sa couleur, son icône et son nom. Au fond, la même icône en
          aplat, très grande et presque effacée.
          <strong>Les icônes montrées ici sont provisoires.</strong>
        </p>
        <p>
          Devant, l'icône est découpée en trois morceaux. Quand on vise la tuile, chacun se décale
          selon sa profondeur : c'est ce qui crée la perspective.
        </p>
      </template>
      <div class="menu">
        <div class="tiles glass glass--thin">
          <app-tile v-for="app in catalog.apps.slice(0, 5)" :key="app.id" :app />
        </div>
      </div>
      <div class="figures">
        <charter-figure
          v-for="level in ICON_LEVELS"
          :key="level.id"
          :background="catalog.apps[0]!.color"
          :title="level.name">
          <app-icon :app="catalog.apps[0]!" :class="level.id" class="split-icon" />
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
        <p>
          Le verre laisse deviner l'image. Son épaisseur dépend de ce qu'on doit lire dessus.
          <strong>Plus il y a de texte, plus il est couvrant.</strong>
        </p>
        <p>
          Le bord est éclairé par le haut. Pas de contour gris, pas d'ombre portée sous un verre du
          menu.
        </p>
      </template>
      <div class="glasses">
        <div
          v-for="{ id, name, usage } in GLASSES"
          :key="id"
          :class="`glass--${id}`"
          class="pane glass">
          <strong>{{ name }}</strong>
          <span>{{ usage }}</span>
        </div>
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
        <p>
          <strong>Les icônes</strong>
          viennent de Tabler. En contour dans l'interface, avec un trait de 2 px. Pleines dans les
          grandes illustrations.
        </p>
        <p>
          Une icône mesure 1,35 fois son texte, soit 23 px dans un bouton. Seule, elle a un nom pour
          les lecteurs d'écran.
        </p>
        <p>
          <strong>Les images</strong>
          sont les visuels officiels des jeux, sans texte ni logo incrusté. Elles gardent leurs
          couleurs : pas de filtre, pas de voile sur toute l'image.
        </p>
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
    grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr));
    gap: 20px;
  }

  .theme-panel {
    padding: 28px;
    border-radius: var(--radius-card);
  }

  .fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 20px;
    margin-top: 18px;

    .wide {
      grid-column: 1 / -1;
    }
  }

  .alert-text {
    margin-bottom: 12px;
  }

  .rules {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
    gap: 24px 20px;

    dt {
      font-weight: 700;
    }

    dd {
      font-size: 16px;
      line-height: 1.45;
      color: var(--color-text-soft);
    }
  }

  .menu {
    padding: clamp(16px, 3vw, 36px);
    border-radius: var(--radius-card);
    background: linear-gradient(155deg, var(--sb-primary), var(--sb-primary-deep) 60%);
    overflow-x: auto;
  }

  .tiles {
    --tile-width: 150px;
    --tile-height: 90px;

    display: flex;
    justify-content: space-between;
    gap: 14px;
    min-width: max-content;
    padding: 16px;
    border-radius: 34px;
  }

  .figures {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
    --figure-height: 170px;

    @media (max-width: variables.$sn-phone) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .split-icon {
    font-size: 104px;

    &.far :deep(.level:not(.level-1)),
    &.middle :deep(.level:not(.level-2)),
    &.near :deep(.level:not(.level-3)) {
      display: none;
    }

    &.near :deep(.level-3) {
      fill: #fff;
    }
  }

  .glasses {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
    gap: 16px;
    padding: 28px;
    border-radius: var(--radius-card);
    background: #6f3d2c url("/games/gta/gta_characters.png") center / cover;
  }

  .pane {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-height: 150px;
    padding: 20px 24px;
    border-radius: 28px;

    &.glass--thin {
      color: #fff;
      text-shadow: 0 1px 6px rgb(0 0 0 / 0.7);
    }

    &.glass--medium {
      color: var(--glass-text);
    }

    strong {
      font-size: 20px;
    }

    span {
      font-size: 16px;
      line-height: 1.4;
    }
  }

  .icons {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(68px, 1fr));
    gap: 12px;
  }

  .icon {
    display: grid;
    place-items: center;
    height: 68px;
    border-radius: var(--radius-tile);
    background: var(--color-surface);
    font-size: 23px;
  }
}
</style>
