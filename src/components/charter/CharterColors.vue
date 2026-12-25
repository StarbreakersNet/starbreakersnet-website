<script lang="ts" setup>
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterSwatch from "@/components/charter/CharterSwatch.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import HAlert from "@/components/c/hAlert.vue";
import HThemeProvider from "@/components/c/hThemeProvider.vue";
import { BACKGROUND_COLORS, BRAND_COLORS, COLOR_ROLES, TEXT_COLORS } from "@/models/CharterColor";
import { useCatalogStore } from "@/stores/catalog";
import { getColorNotations, getContrast } from "@/utils/colorFormat";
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
        <p>
          <strong>La couleur primaire est le bordeaux du logo.</strong>
          C'est la couleur de Starbreakers : elle remplit, elle porte les textes blancs.
        </p>
        <p>
          <strong>La couleur d'accent est le jaune.</strong>
          Il montre l'action principale et l'anneau, sur fond sombre uniquement.
        </p>
        <p>Les valeurs CMJN sont un point de départ : un imprimeur doit les caler.</p>
      </template>
      <div class="palette">
        <div
          v-for="color in BRAND_COLORS"
          :key="color.variable"
          :class="{ light: color.variable === '--brand-accent-color' }"
          :style="{ background: `var(${color.variable})` }"
          class="color">
          <div>
            <strong class="name">{{ color.name }}</strong>
            <p>{{ color.description }}</p>
          </div>
          <dl class="notations">
            <template v-for="{ name, value } in getColorNotations(color.hex)" :key="name">
              <dt>{{ name }}</dt>
              <dd>{{ value }}</dd>
            </template>
          </dl>
        </div>
      </div>
    </charter-topic>

    <charter-topic title="Le rôle de chaque couleur">
      <template #intro>
        <p>On choisit une couleur par son rôle, jamais par son code.</p>
        <p>
          Quand le thème change, le rôle reste et la couleur suit. L'action principale est jaune sur
          le sombre, bordeaux sur le clair : elle se voit dans les deux cas.
        </p>
        <p>Dans le code, chaque rôle est une variable du thème de Naive UI.</p>
      </template>
      <charter-table :columns="['Rôle', 'Thème sombre', 'Thème clair', 'Où', 'Variable']">
        <tr v-for="role in COLOR_ROLES" :key="role.variable">
          <td>{{ role.name }}</td>
          <td>
            <h-theme-provider class="role" tag="span" theme="dark">
              <charter-swatch :color="`var(${role.variable})`" />
            </h-theme-provider>
          </td>
          <td>
            <h-theme-provider class="role" tag="span" theme="light">
              <charter-swatch :color="`var(${role.variable})`" />
            </h-theme-provider>
          </td>
          <td class="soft">{{ role.description }}</td>
          <td>
            <code>{{ role.variable }}</code>
          </td>
        </tr>
      </charter-table>
    </charter-topic>

    <charter-topic title="Les couleurs du carrousel">
      <template #intro>
        <p>Chaque diapo apporte sa couleur. Le site en calcule le reste.</p>
        <p>
          <strong>L'aplat</strong>
          prend la teinte dominante de l'image, ou la couleur de l'app, assombrie jusqu'à ce que le
          blanc y soit à 11:1.
        </p>
        <p>
          <strong>Le bouton principal</strong>
          garde cette teinte, plus vive, avec un texte blanc à 5,8:1. Il s'éclaircit au survol et
          s'assombrit quand on appuie, sans jamais passer sous 4,6:1.
        </p>
        <p>
          <strong>Exception :</strong>
          la diapo Starbreakers garde l'accent jaune et son texte bordeaux.
        </p>
      </template>
      <ul class="slides">
        <li v-for="row in slideRows" :key="row.id" :style="{ background: row.color }" class="slide">
          <strong>{{ row.title }}</strong>
          <span class="value">{{ row.color.toUpperCase() }}</span>
          <span :style="{ background: row.action }" class="value action">
            {{ row.action?.toUpperCase() }}
          </span>
        </li>
      </ul>
    </charter-topic>

    <charter-topic title="Les états">
      <template #intro>
        <p>Quatre couleurs pour dire où l'on en est. Elles ne servent à rien d'autre.</p>
        <p>Une icône les accompagne toujours : la couleur seule ne suffit pas à tout le monde.</p>
        <p>
          <strong>L'alerte est orange,</strong>
          pour ne pas se confondre avec l'accent jaune.
        </p>
      </template>
      <div class="themes">
        <h-theme-provider
          v-for="theme in THEMES"
          :key="theme.id"
          :theme="theme.id"
          class="theme-panel">
          <strong>{{ theme.name }}</strong>
          <h-alert
            v-for="state in STATES"
            :key="state.type"
            :title="state.title"
            :type="state.type">
            {{ state.text }}
          </h-alert>
        </h-theme-provider>
      </div>
    </charter-topic>

    <charter-topic title="Les contrastes">
      <template #intro>
        <p>
          Un texte se lit à partir de 4,5:1. C'est le niveau AA des règles d'accessibilité WCAG, et
          le minimum chez nous.
        </p>
        <p>Les couples marqués Non ne servent jamais pour un texte.</p>
        <p>
          Le blanc sur l'accent est illisible : un texte posé sur le jaune est toujours bordeaux.
        </p>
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
  .soft {
    font-size: 1rem;
    color: var(--text-color-3);
  }

  code {
    font-size: 0.875rem;
    white-space: nowrap;
  }

  .palette {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
    gap: 20px;
  }

  .color {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 48px;
    min-height: 300px;
    padding: 28px 30px;
    border-radius: var(--border-radius-large);
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.1);
    color: #fff;
    line-height: 1.4;

    &.light {
      color: var(--brand-deep-color);
    }

    .name {
      font-size: 2.125rem;
      line-height: 1.2;
      letter-spacing: -0.025em;
    }
  }

  .notations {
    display: grid;
    grid-template-columns: 62px 1fr;
    gap: 3px 0;
    font-size: 1rem;
    font-variant-numeric: tabular-nums;

    dt {
      font-weight: 600;
    }
  }

  .role {
    display: inline-block;
    padding: 8px 16px 8px 8px;
    border-radius: 17px;
    background: var(--body-color);
  }

  .slides {
    display: grid;
    gap: 12px;
    padding: 0;
    list-style: none;
  }

  .slide {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 24px;
    padding: 14px 14px 14px 24px;
    border-radius: 25px;
    color: #fff;
  }

  .value {
    font-size: 1rem;
    font-variant-numeric: tabular-nums;

    &.action {
      padding: 10px 20px;
      border-radius: 999px;
      font-weight: 700;
    }
  }

  .themes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
    gap: 20px;
  }

  .theme-panel {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 26px;
    border-radius: var(--border-radius-large);
    background: var(--body-color);
  }

  .contrast {
    padding: 5px;
    border: 0;
  }

  .pair {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 112px;
    height: 74px;
    padding: 10px 14px;
    border-radius: 16px;
    box-shadow: inset 0 0 0 1px var(--divider-color);
    font-size: 0.9375rem;
    line-height: 1.3;

    &.unreadable {
      justify-content: center;
      color: var(--text-color-3);
    }
  }

  .letters {
    font-size: 1.625rem;
    font-weight: 700;
  }
}
</style>
