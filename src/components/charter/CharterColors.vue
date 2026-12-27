<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterSwatch from "@/components/charter/CharterSwatch.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import SAlert from "@/components/c/sAlert.vue";
import CharterPanel from "@/components/charter/CharterPanel.vue";
import SFlex from "@/components/c/sFlex.vue";
import SLi from "@/components/c/sLi.vue";
import SP from "@/components/c/sP.vue";
import SText from "@/components/c/sText.vue";
import SUl from "@/components/c/sUl.vue";
import { BACKGROUND_COLORS, BRAND_COLORS, COLOR_ROLES, TEXT_COLORS } from "@/models/CharterColor";
import { useCatalogStore } from "@/stores/catalog";
import { getColorNotations, getContrast } from "@/utils/colorFormat";
import { getThemeColors } from "@/utils/naiveTheme";
import { getPanelColor, getSlideColors } from "@/utils/slideColors";

const READABLE_CONTRAST = 4.5;
const STRONG_CONTRAST = 7;

const STATES = [
  { type: "error", title: "Danger", text: "Supprimer, champ en erreur" },
  { type: "warning", title: "Alerte", text: "Adresse à confirmer, action à faire" },
  { type: "success", title: "Succès", text: "Enregistré, envoyé" },
  { type: "info", title: "Info", text: "Changement en attente" },
] as const;

const THEMES = [
  { id: "dark", name: "Thème sombre" },
  { id: "light", name: "Thème clair" },
] as const;

const catalog = useCatalogStore();
const themeVars = useThemeVars();

const slideRows = [
  ...catalog.slides
    .filter(slide => !slide.brand)
    .map(({ id, title, color }) => ({ id, title, color })),
  ...catalog.apps.map(({ id, name, color }) => ({ id, title: name, color: getPanelColor(color) })),
].map(row => ({ ...row, action: getSlideColors(row.color).primaryColor }));

const contrastRows = TEXT_COLORS.map(text => ({
  ...text,
  cells: BACKGROUND_COLORS.map(background => {
    const contrast = getContrast(text.hex, background.hex);

    return {
      background: background.hex,
      isReadable: contrast >= READABLE_CONTRAST,
      level: contrast >= STRONG_CONTRAST ? "AAA" : "AA",
      ratio: contrast.toLocaleString("fr", { maximumFractionDigits: 1 }),
    };
  }),
}));
</script>

<template>
  <charter-chapter class="charter-colors" title="Couleurs">
    <charter-topic title="Primaire et accent">
      <template #intro>
        <s-p>
          <strong>La couleur primaire est le bordeaux du logo.</strong>
          C'est la couleur de Starbreakers : elle remplit, elle porte les textes blancs.
        </s-p>
        <s-p>
          <strong>La couleur d'accent est le jaune.</strong>
          Il montre l'action principale et l'anneau, sur fond sombre uniquement.
        </s-p>
        <s-p>Les valeurs CMJN sont un point de départ : un imprimeur doit les caler.</s-p>
      </template>
      <div class="palette">
        <s-flex
          v-for="color in BRAND_COLORS"
          :key="color.key"
          :class="{ light: color.key === 'brandAccentColor' }"
          :style="{ background: themeVars[color.key] }"
          :size="48"
          class="color"
          justify="space-between"
          vertical>
          <div>
            <strong class="name">{{ color.name }}</strong>
            <s-p>{{ color.description }}</s-p>
          </div>
          <dl class="notations">
            <template
              v-for="{ name, value } in getColorNotations(themeVars[color.key])"
              :key="name">
              <dt>{{ name }}</dt>
              <dd>{{ value }}</dd>
            </template>
          </dl>
        </s-flex>
      </div>
    </charter-topic>

    <charter-topic title="Le rôle de chaque couleur">
      <template #intro>
        <s-p>On choisit une couleur par son rôle, jamais par son code.</s-p>
        <s-p>
          Quand le thème change, le rôle reste et la couleur suit. L'action principale est jaune sur
          le sombre, bordeaux sur le clair : elle se voit dans les deux cas.
        </s-p>
        <s-p>Dans le code, chaque rôle est une clé du thème de Naive UI.</s-p>
      </template>
      <charter-table :columns="['Rôle', 'Thème sombre', 'Thème clair', 'Où', 'Clé du thème']">
        <tr v-for="role in COLOR_ROLES" :key="role.key">
          <td>{{ role.name }}</td>
          <td v-for="{ id } in THEMES" :key="id">
            <charter-swatch :color="getThemeColors(id)[role.key] ?? ''" :theme="id" />
          </td>
          <td>
            <s-text depth="3">{{ role.description }}</s-text>
          </td>
          <td>
            <code>{{ role.key }}</code>
          </td>
        </tr>
      </charter-table>
    </charter-topic>

    <charter-topic title="Les couleurs du carrousel">
      <template #intro>
        <s-p>Chaque diapo apporte sa couleur. Le site en calcule le reste.</s-p>
        <s-p>
          <strong>L'aplat</strong>
          prend la teinte dominante de l'image, ou la couleur de l'app, assombrie jusqu'à ce que le
          blanc y soit à 11:1.
        </s-p>
        <s-p>
          <strong>Le bouton principal</strong>
          garde cette teinte, plus vive, avec un texte blanc à 5,8:1. Il s'éclaircit au survol et
          s'assombrit quand on appuie, sans jamais passer sous 4,6:1.
        </s-p>
        <s-p>
          <strong>Exception :</strong>
          la diapo Starbreakers suit le thème du site : bouton jaune en sombre, bordeaux en clair.
        </s-p>
      </template>
      <s-ul align-text class="slides">
        <s-li
          v-for="row in slideRows"
          :key="row.id"
          :style="{ background: row.color }"
          class="slide">
          <strong>{{ row.title }}</strong>
          <span class="value">{{ row.color.toUpperCase() }}</span>
          <span :style="{ background: row.action }" class="value action">
            {{ row.action?.toUpperCase() }}
          </span>
        </s-li>
      </s-ul>
    </charter-topic>

    <charter-topic title="Les états">
      <template #intro>
        <s-p>Quatre couleurs pour dire où l'on en est. Elles ne servent à rien d'autre.</s-p>
        <s-p>
          Une icône les accompagne toujours : la couleur seule ne suffit pas à tout le monde.
        </s-p>
        <s-p>
          <strong>L'alerte est orange,</strong>
          pour ne pas se confondre avec l'accent jaune.
        </s-p>
      </template>
      <div class="themes">
        <charter-panel
          v-for="theme in THEMES"
          :key="theme.id"
          :theme="theme.id"
          class="theme-panel">
          <s-flex :size="14" vertical>
            <strong>{{ theme.name }}</strong>
            <s-alert
              v-for="state in STATES"
              :key="state.type"
              :title="state.title"
              :type="state.type">
              {{ state.text }}
            </s-alert>
          </s-flex>
        </charter-panel>
      </div>
    </charter-topic>

    <charter-topic title="Les contrastes">
      <template #intro>
        <s-p>
          Un texte se lit à partir de 4,5:1. C'est le niveau AA des règles d'accessibilité WCAG, et
          le minimum chez nous.
        </s-p>
        <s-p>Les couples marqués Non ne servent jamais pour un texte.</s-p>
        <s-p>
          Le blanc sur l'accent est illisible : un texte posé sur le jaune est toujours bordeaux.
        </s-p>
      </template>
      <charter-table :columns="['Texte', ...BACKGROUND_COLORS.map(({ name }) => name)]">
        <tr v-for="row in contrastRows" :key="row.hex">
          <td>{{ row.name }}</td>
          <td v-for="cell in row.cells" :key="cell.background" class="contrast">
            <span
              v-if="cell.isReadable"
              :style="{ background: cell.background, color: row.hex }"
              class="pair">
              <span class="letters">Aa</span>
              <span>
                {{ cell.ratio }}
                <br />
                {{ cell.level }}
              </span>
            </span>
            <span v-else class="pair unreadable">Non</span>
          </td>
        </tr>
      </charter-table>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
.charter-colors {
  code {
    font-size: 0.875rem;
    white-space: nowrap;
  }

  .palette {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(18.75rem, 100%), 1fr));
    gap: 1.25rem;
  }

  .color {
    min-height: 18.75rem;
    padding: 1.75rem 1.875rem;
    border-radius: v-bind("themeVars.borderRadiusLarge");
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.1);
    color: #fff;
    line-height: 1.4;

    &.light {
      color: v-bind("themeVars.brandDeepColor");
    }

    .n-p {
      color: inherit;
    }

    .name {
      font-size: 2.125rem;
      line-height: 1.2;
      letter-spacing: -0.025em;
    }
  }

  .notations {
    display: grid;
    grid-template-columns: 3.875rem 1fr;
    gap: 0.1875rem 0;
    font-size: 1rem;
    font-variant-numeric: tabular-nums;

    dt {
      font-weight: 600;
    }
  }

  .slides {
    display: grid;
    gap: 0.75rem;
    list-style: none;
  }

  .slide {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 1.5rem;
    margin: 0;
    padding: 0.875rem 0.875rem 0.875rem 1.5rem;
    border-radius: 1.5625rem;
    color: #fff;
  }

  .value {
    font-size: 1rem;
    font-variant-numeric: tabular-nums;

    &.action {
      padding: 0.625rem 1.25rem;
      border-radius: 999px;
      font-weight: 700;
    }
  }

  .themes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
    gap: 1.25rem;
  }

  .theme-panel {
    padding: 1.625rem;
  }

  .contrast {
    padding: 0.3125rem;
    border: 0;
  }

  .pair {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 7rem;
    height: 4.625rem;
    padding: 0.625rem 0.875rem;
    border-radius: 1rem;
    box-shadow: inset 0 0 0 1px v-bind("themeVars.dividerColor");
    font-size: 0.9375rem;
    line-height: 1.3;

    &.unreadable {
      justify-content: center;
      color: v-bind("themeVars.textColor3");
    }
  }

  .letters {
    font-size: 1.625rem;
    font-weight: 700;
  }
}
</style>
