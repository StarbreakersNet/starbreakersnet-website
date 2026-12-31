<script lang="ts" setup>
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterSwatch from "@/components/charter/CharterSwatch.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import type { SlideLayout } from "@/types/SlideLayout";
import SLi from "@/components/c/sLi.vue";
import SP from "@/components/c/sP.vue";
import SUl from "@/components/c/sUl.vue";
import { EXAMPLE_COLOR } from "@/models/CharterExample";
import { getContrast } from "@/utils/colorFormat";
import { getPanelColor, getSlideColors } from "@/utils/slideColors";

interface LayoutExample {
  id: string;
  layout: SlideLayout;
  title: string;
  description: string;
  hasSubject?: boolean;
}

const LAYOUTS: LayoutExample[] = [
  {
    id: "banner",
    layout: "banner",
    title: "Bandeau",
    description:
      "Titre, phrase et boutons sur une ligne, en bas. Pour une image large et équilibrée.",
  },
  {
    id: "center",
    layout: "center",
    title: "Centré",
    description: "Texte au milieu, image au-dessus. Pour un logo ou une illustration.",
  },
  {
    id: "left",
    layout: "left",
    title: "Gauche",
    description: "Texte à gauche. Pour une image dont l'essentiel est à droite.",
  },
  { id: "right", layout: "right", title: "Droite", description: "Le miroir de Gauche." },
  {
    id: "left-subject",
    layout: "left",
    title: "Gauche, avec un sujet",
    description: "Un second média devant le fond, du côté opposé au texte.",
    hasSubject: true,
  },
  {
    id: "right-subject",
    layout: "right",
    title: "Droite, avec un sujet",
    description: "La même chose, de l'autre côté.",
    hasSubject: true,
  },
];

const panelColor = getPanelColor(EXAMPLE_COLOR);
const { primaryColor, primaryColorHover, primaryColorPressed } = getSlideColors(panelColor);

const COLOR_ROWS = [
  { name: "Couleur de départ", color: EXAMPLE_COLOR },
  { name: "Aplat", color: panelColor },
  { name: "Bouton principal", color: primaryColor },
  { name: "Bouton, au survol", color: primaryColorHover },
  { name: "Bouton, appuyé", color: primaryColorPressed },
].map(({ name, color = "" }) => ({
  name,
  color,
  contrast: getContrast("#ffffff", color).toLocaleString("fr", { maximumFractionDigits: 1 }),
}));
</script>

<template>
  <charter-chapter class="charter-carousel" title="Carrousel">
    <charter-topic title="Les types de diapo">
      <template #intro>
        <s-p>Quatre types, à choisir selon l'image : on place le texte là où elle est vide.</s-p>
        <s-p>L'image se fond dans l'aplat du côté du texte. Elle n'est jamais coupée net.</s-p>
        <s-p>
          <strong>Le sujet</strong>
          est facultatif, image ou vidéo. Il existe sur Gauche et Droite, et il arrive en même temps
          que le texte.
        </s-p>
        <s-p>Sur téléphone, l'image et le sujet passent en haut, le texte en dessous.</s-p>
      </template>
      <s-ul align-text class="layouts">
        <s-li v-for="example in LAYOUTS" :key="example.id" class="layout">
          <div :class="example.layout" class="screen">
            <span class="picture" />
            <img
              v-if="example.hasSubject"
              alt=""
              class="subject"
              loading="lazy"
              src="/charter/subject.svg" />
            <span class="shade" />
            <span class="text">
              <span class="heading">Titre</span>
              <span class="action" />
            </span>
            <span class="dock" />
          </div>
          <strong>{{ example.title }}</strong>
          <s-p depth="3">{{ example.description }}</s-p>
        </s-li>
      </s-ul>
    </charter-topic>

    <charter-topic title="La couleur d'une diapo">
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
          la diapo Starbreakers garde l'accent jaune et son texte bordeaux.
        </s-p>
      </template>
      <charter-table :columns="['Exemple avec un bleu', 'Couleur', 'Contraste avec le blanc']">
        <tr v-for="{ name, color, contrast } in COLOR_ROWS" :key="name">
          <td>{{ name }}</td>
          <td><charter-swatch :color theme="dark" /></td>
          <td>{{ contrast }}:1</td>
        </tr>
      </charter-table>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
.charter-carousel {
  .layouts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(17.5rem, 100%), 1fr));
    gap: 2rem 1.375rem;
    list-style: none;
  }

  .layout {
    margin: 0;
  }

  .screen {
    --panel: v-bind(panelColor);

    position: relative;
    aspect-ratio: 16 / 10;
    margin-bottom: 0.875rem;
    border-radius: 1.375rem;
    overflow: hidden;
    background: var(--panel);
    color: #fff;

    > * {
      position: absolute;
    }
  }

  .picture {
    inset: 0;
    background: url("/charter/landscape.svg") center / cover;
  }

  .shade {
    inset: 0;
    background: linear-gradient(0deg, var(--panel) 4%, transparent 62%);
  }

  .text {
    bottom: 27%;
    display: flex;
    flex-direction: column;
    gap: 0.4375rem;
  }

  .heading {
    font-size: 1.75rem;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .action {
    width: 3.875rem;
    height: 1rem;
    border-radius: 0.5rem;
    background: v-bind(primaryColor);
  }

  .dock {
    inset: auto 6% 7%;
    height: 14%;
    border-radius: 0.5625rem;
    background: rgb(255 255 255 / 0.24);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.4);
  }

  .subject {
    bottom: 6%;
    height: 82%;
    width: 54%;
    object-fit: contain;
    object-position: 50% 100%;
  }

  .banner .text {
    right: 6%;
    left: 6%;
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }

  .center .text {
    right: 0;
    left: 0;
    align-items: center;
  }

  .left {
    .text {
      left: 6%;
    }

    .subject {
      right: 2%;
    }

    .shade {
      background:
        linear-gradient(0deg, var(--panel) 4%, transparent 44%),
        linear-gradient(90deg, var(--panel) 22%, transparent 66%);
    }
  }

  .right {
    .picture {
      transform: scaleX(-1);
    }

    .text {
      right: 6%;
      align-items: flex-end;
    }

    .subject {
      left: 2%;
    }

    .shade {
      background:
        linear-gradient(0deg, var(--panel) 4%, transparent 44%),
        linear-gradient(270deg, var(--panel) 22%, transparent 66%);
    }
  }
}
</style>
