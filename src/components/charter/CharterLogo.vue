<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconDownload, IconUserFilled } from "@tabler/icons-vue";
import AppIcon from "@/components/AppIcon.vue";
import AppRing from "@/components/AppRing.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterFigure from "@/components/charter/CharterFigure.vue";
import SCard from "@/components/c/sCard.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import SButton from "@/components/c/sButton.vue";
import SLi from "@/components/c/sLi.vue";
import SP from "@/components/c/sP.vue";
import SText from "@/components/c/sText.vue";
import SUl from "@/components/c/sUl.vue";
import { BUILT_IN_APPS } from "@/models/AppItem";
import { LOGO_VERSIONS } from "@/models/LogoVersion";
import { getPanelColor } from "@/utils/slideColors";

const themeVars = useThemeVars();

const LOGO_SIZES = [
  {
    size: 96,
    file: "/logo/logo-jaune.svg",
    title: "96 px et plus",
    description: "Logo complet, dans toutes ses formes",
  },
  {
    size: 48,
    file: "/logo/logo-jaune.svg",
    title: "48 px",
    description: "La plus petite taille du logo complet. En imprimé : 15 mm",
  },
  {
    size: 28,
    file: "/logo/etoile-jaune.svg",
    title: "De 16 à 47 px",
    description: "L'étoile seule : onglet du navigateur, notification",
  },
];

const FORBIDDEN_USES = [
  { id: "stretched", title: "L'étirer ou l'écraser" },
  { id: "tilted", title: "L'incliner" },
  { id: "recolored", title: "Changer ses couleurs" },
  { id: "unreadable", title: "Le jaune sur un fond clair" },
  { id: "shadowed", title: "Ajouter une ombre ou un halo" },
  { id: "crowded", title: "Le poser sur une photo chargée" },
  { id: "closed", title: "Refermer l'anneau derrière l'étoile" },
  { id: "cut", title: "Couper ou retirer un morceau" },
];

const WORDINGS = [
  {
    good: "Une grande famille ouverte à tous, surtout aux plus marrants !",
    bad: "Rejoignez notre communauté de joueurs",
    reason: "On reconnaît la bande, pas une agence",
  },
  { good: "Se connecter", bad: "Connexion", reason: "Un bouton dit ce qu'il fait" },
  {
    good: "Votre adresse n'est pas encore confirmée. Lien perdu ou expiré ?",
    bad: "Erreur : email non vérifié",
    reason: "On explique, puis on propose la suite",
  },
  {
    good: "Supprimer définitivement",
    bad: "OK",
    reason: "Quand c'est grave, le bouton le dit",
  },
  {
    good: "Cette page n'existe pas ou a été déplacée.",
    bad: "Oups ! Une erreur est survenue",
    reason: 'Pas de "Oups", pas de jargon',
  },
];

const exampleApp = BUILT_IN_APPS.find(app => app.id === "discord") ?? BUILT_IN_APPS[0]!;
</script>

<template>
  <charter-chapter class="charter-logo" title="Logo">
    <charter-topic title="Le logo">
      <template #intro>
        <s-p>
          Une étoile qui sert de boussole, et deux petites étoiles qui tournent autour, chacune
          poursuivie par une ligne.
        </s-p>
      </template>
      <div class="showcase">
        <img alt="Logo des Starbreakers" class="logo" src="/logo/logo-jaune.svg" />
      </div>
    </charter-topic>

    <charter-topic title="Construction">
      <template #intro>
        <s-p>
          Le logo se pose sur une grille de 1024. Il en occupe 824, centré, avec 100 de marge tout
          autour.
        </s-p>
        <s-p>
          <strong>Zone de protection.</strong>
          Rien n'entre dans cette marge : un huitième de la hauteur du logo, de chaque côté.
        </s-p>
        <s-p>
          <strong>Taille minimale.</strong>
          L'anneau disparaît quand le logo est trop petit. En dessous de 48 px, on garde l'étoile
          seule.
        </s-p>
      </template>
      <div class="construction">
        <svg class="grid" viewBox="-512 -512 1024 1024">
          <rect class="ground" height="1024" rx="60" width="1024" x="-512" y="-512" />
          <image height="824" href="/logo/logo-jaune.svg" width="824" x="-412" y="-412" />
          <g class="guides">
            <path d="M-412-512V512M412-512V512M-512-412H512M-512 412H512M-412 0H412M0-412V412" />
            <circle r="304" />
          </g>
          <g class="measures" text-anchor="middle">
            <text x="-462" y="-450">100</text>
            <text x="0" y="-450">824</text>
            <text x="462" y="-450">100</text>
          </g>
        </svg>
        <s-ul align-text class="sizes">
          <s-li v-for="{ size, file, title, description } in LOGO_SIZES" :key="size" class="size">
            <span class="sample"><img :src="file" :width="size" alt="" /></span>
            <span>
              <strong>{{ title }}</strong>
              <s-p depth="3">{{ description }}</s-p>
            </span>
          </s-li>
        </s-ul>
      </div>
    </charter-topic>

    <charter-topic title="Versions et fichiers">
      <template #intro>
        <s-p>
          Le logo est jaune sur le bordeaux primaire. C'est la version à prendre par défaut.
        </s-p>
        <s-p>
          Les autres existent pour des cas précis, et il n'y en a pas d'autres. Pour un avatar, on
          garde le fond bordeaux : carré sur GitHub, rond sur Discord.
        </s-p>
        <s-button class="download-all" download href="/logo/logo-starbreakers.zip" type="primary">
          <template #icon>
            <icon-download />
          </template>
          Télécharger les logos
        </s-button>
      </template>
      <div class="figures">
        <charter-figure
          v-for="version in LOGO_VERSIONS"
          :key="version.file"
          :background="version.background"
          :description="version.description"
          :title="version.title">
          <img :src="version.file" alt="" class="version" />
          <template #actions>
            <s-button :href="version.file" class="download" download link>
              Télécharger en SVG
            </s-button>
          </template>
        </charter-figure>
      </div>
    </charter-topic>

    <charter-topic title="Usages interdits">
      <template #intro>
        <s-p>
          Le logo ne se modifie pas. Si aucune version ne convient, on change le fond, pas le logo.
        </s-p>
      </template>
      <div class="figures">
        <charter-figure
          v-for="use in FORBIDDEN_USES"
          :key="use.id"
          :class="['forbidden', use.id]"
          :title="use.title"
          :background="themeVars.brandPrimaryColor">
          <img alt="" class="version" src="/logo/logo-jaune.svg" />
          <img v-if="use.id === 'closed'" alt="" class="ring" src="/logo/anneau-jaune.svg" />
        </charter-figure>
      </div>
    </charter-topic>

    <charter-topic title="L'anneau">
      <template #intro>
        <s-p>
          Il quitte le logo pour entourer ce qui compte sur l'écran : une app, un avatar, un
          message.
        </s-p>
        <s-p>
          <strong>Toujours complet.</strong>
          Deux lignes, chacune à la poursuite de son étoile : fines au départ, épaisses à l'arrivée.
          On ne reprend jamais l'anneau coupé du logo.
        </s-p>
        <s-p>
          <strong>Il tourne dans le sens des aiguilles d'une montre,</strong>
          pour que les lignes suivent les étoiles. Les étoiles restent droites.
        </s-p>
      </template>
      <div class="figures">
        <charter-figure
          :background="getPanelColor(exampleApp.color)"
          description="Blanc, sur sa diapo"
          title="Une app">
          <app-ring class="example-ring white">
            <app-icon :app="exampleApp" />
          </app-ring>
        </charter-figure>
        <charter-figure
          :background="themeVars.brandPrimaryColor"
          description="Connexion et compte"
          title="Un membre">
          <app-ring class="example-ring"><icon-user-filled /></app-ring>
        </charter-figure>
        <charter-figure
          :background="themeVars.brandPrimaryColor"
          description="Page introuvable"
          title="Un message">
          <app-ring class="example-ring"><span class="code">404</span></app-ring>
        </charter-figure>
        <charter-figure
          :background="themeVars.brandPrimaryColor"
          description="Il tourne pendant un chargement"
          title="Une attente">
          <app-ring class="example-ring" loading />
        </charter-figure>
      </div>
      <div class="rules">
        <div>
          <strong>Ses proportions</strong>
          <s-p depth="3">
            Le sujet occupe au plus les trois quarts du diamètre. Il est toujours centré. Les deux
            étoiles sont face à face, inclinées de 30°.
          </s-p>
        </div>
        <div>
          <strong>Sa taille</strong>
          <s-p depth="3">120 px au minimum. En dessous, les lignes sont trop fines.</s-p>
        </div>
        <div>
          <strong>Sa couleur</strong>
          <s-p depth="3">Jaune sur les écrans Starbreakers, blanc sur la diapo d'une app.</s-p>
        </div>
      </div>
    </charter-topic>

    <charter-topic title="Le nom et le ton">
      <template #intro>
        <s-p>
          Starbreakers prend une seule majuscule, au début. Le nom ne se dessine pas : il s'écrit en
          Figtree gras, comme un titre.
        </s-p>
        <s-p>Le site, lui, s'appelle StarbreakersNet.</s-p>
        <s-p>
          <strong>Le site vouvoie,</strong>
          avec le sourire. On parle comme à quelqu'un qui passe à la maison.
        </s-p>
      </template>
      <div class="rules">
        <s-card>
          <strong class="word">Starbreakers</strong>
          <s-text depth="3">La communauté et le logo</s-text>
        </s-card>
        <s-card>
          <s class="word">StarBreakers</s>
          <s-text depth="3">Pas de majuscule au milieu</s-text>
        </s-card>
        <s-card>
          <s class="word">STARBREAKERS</s>
          <s-text depth="3">Pas tout en capitales</s-text>
        </s-card>
      </div>
      <charter-table :columns="['On écrit', 'Plutôt que', 'Pourquoi']">
        <tr v-for="{ good, bad, reason } in WORDINGS" :key="good">
          <td class="wide">{{ good }}</td>
          <td class="wide">{{ bad }}</td>
          <td class="wide">
            <s-text depth="3">{{ reason }}</s-text>
          </td>
        </tr>
      </charter-table>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-logo {
  .showcase {
    display: grid;
    place-items: center;
    padding: 3.5rem 1.5rem;
    border-radius: v-bind("themeVars.borderRadiusLarge");
    background: v-bind("themeVars.brandPrimaryColor");

    .logo {
      width: min(27.5rem, 80%);
    }
  }

  .construction {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(18.75rem, 100%), 1fr));
    align-items: center;
    gap: 2.5rem;
  }

  .grid {
    width: 100%;

    .ground {
      fill: v-bind("themeVars.brandPrimaryColor");
    }

    .guides {
      fill: none;
      stroke: #fff;
      stroke-width: 2.5;
      stroke-dasharray: 10 9;
      opacity: 0.75;
    }

    .measures {
      fill: #fff;
      font-size: 1.6875rem;
      font-weight: 600;
    }
  }

  .sizes {
    display: flex;
    flex-direction: column;
    gap: 1.625rem;
    list-style: none;
  }

  .size {
    display: grid;
    grid-template-columns: 7.25rem minmax(0, 1fr);
    align-items: center;
    gap: 1.25rem;
    margin: 0;

    .sample {
      display: grid;
      place-items: center;
      height: 7.25rem;
      border-radius: 1.75rem;
      background: v-bind("themeVars.brandPrimaryColor");
    }
  }

  .figures {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 2rem 1.25rem;

    @media (max-width: variables.$sn-tablet) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (max-width: variables.$sn-phone) {
      --figure-height: 10.625rem;
    }
  }

  .version {
    width: min(10.625rem, 78%);
  }

  .download-all {
    margin-top: 1.5rem;
  }

  .download {
    margin-top: 0.25rem;
    font-size: 1rem;
  }

  .forbidden {
    // Une croix dans le coin, dans la couleur du danger
    :deep(.frame)::after {
      content: "";
      position: absolute;
      top: 0.875rem;
      right: 0.875rem;
      width: 1.875rem;
      height: 1.875rem;
      border-radius: 50%;
      background:
        linear-gradient(45deg, transparent 46%, #fff 46% 54%, transparent 54%) center / 1rem 1rem
          no-repeat,
        linear-gradient(-45deg, transparent 46%, #fff 46% 54%, transparent 54%) center / 1rem 1rem
          no-repeat,
        v-bind("themeVars.errorColor");
    }

    &.stretched .version {
      transform: scale(1.25, 0.75);
    }

    &.tilted .version {
      transform: rotate(24deg);
    }

    &.recolored .version {
      filter: hue-rotate(130deg);
    }

    &.unreadable :deep(.frame) {
      background-color: #fff !important;
    }

    &.shadowed .version {
      filter: drop-shadow(0 0 16px #ff7a00) drop-shadow(0 10px 6px #000);
    }

    &.crowded :deep(.frame) {
      background: #6f3d2c url("/games/gta/gta_characters.png") center / cover !important;
    }

    &.closed .ring {
      position: absolute;
      width: min(9rem, 66%);
    }

    &.cut .version {
      clip-path: inset(0 0 0 32%);
    }
  }

  .example-ring {
    --ring-size: 10.5rem;

    color: #fff;

    &.white {
      --ring-color: #fff;
    }

    .code {
      font-size: 0.8em;
      font-weight: 800;
      letter-spacing: -0.04em;
    }

    @media (max-width: variables.$sn-phone) {
      --ring-size: 8.125rem;
    }
  }

  .rules {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(14.375rem, 100%), 1fr));
    gap: 1.5rem 1.25rem;
  }

  .word {
    font-size: 1.875rem;
    font-weight: 700;
    letter-spacing: -0.03em;
  }

  s {
    text-decoration: line-through 3px v-bind("themeVars.errorColor");
  }
}
</style>
