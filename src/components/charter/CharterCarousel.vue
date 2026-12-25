<script lang="ts" setup>
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import type { SlideLayout } from "@/types/SlideLayout";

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
</script>

<template>
  <charter-chapter class="charter-carousel" title="Carrousel">
    <charter-topic title="Les types de diapo">
      <template #intro>
        <p>Quatre types, à choisir selon l'image : on place le texte là où elle est vide.</p>
        <p>L'image se fond dans l'aplat du côté du texte. Elle n'est jamais coupée net.</p>
        <p>
          <strong>Le sujet</strong>
          est facultatif, image ou vidéo. Il existe sur Gauche et Droite, et il arrive en même temps
          que le texte.
        </p>
        <p>Sur téléphone, l'image et le sujet passent en haut, le texte en dessous.</p>
      </template>
      <ul class="layouts">
        <li v-for="example in LAYOUTS" :key="example.id">
          <div :class="example.layout" aria-hidden="true" class="screen">
            <span class="picture" />
            <img
              v-if="example.hasSubject"
              alt=""
              class="subject"
              loading="lazy"
              src="/games/gta/gta_characters.png" />
            <span class="shade" />
            <span class="text">
              <span class="heading">Titre</span>
              <span class="action" />
            </span>
            <span class="dock" />
          </div>
          <strong>{{ example.title }}</strong>
          <p class="soft">{{ example.description }}</p>
        </li>
      </ul>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
.charter-carousel {
  .soft {
    font-size: 16px;
    line-height: 1.45;
    color: var(--color-text-soft);
  }

  .layouts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
    gap: 32px 22px;
    padding: 0;
    list-style: none;
  }

  .screen {
    --panel: #4a3929;

    position: relative;
    aspect-ratio: 16 / 10;
    margin-bottom: 14px;
    border-radius: 22px;
    overflow: hidden;
    background: var(--panel);
    color: #fff;

    > * {
      position: absolute;
    }
  }

  .picture {
    inset: 0;
    background:
      radial-gradient(circle at 74% 26%, #ffe3a6 0 7%, transparent 7.5%),
      linear-gradient(200deg, #f3a45c, #c9643f 46%, #6f3d2c 47%, #4a3929);
  }

  .shade {
    inset: 0;
    background: linear-gradient(0deg, var(--panel) 4%, transparent 62%);
  }

  .text {
    bottom: 27%;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .heading {
    font-size: 28px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .action {
    width: 62px;
    height: 16px;
    border-radius: 8px;
    background: #a35a1b;
  }

  .dock {
    inset: auto 6% 7%;
    height: 14%;
    border-radius: 9px;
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
