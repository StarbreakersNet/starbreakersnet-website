import {
  type Icon,
  IconDownload,
  IconExternalLink,
  IconLogin2,
  IconShoppingCart,
} from "@tabler/icons-vue";
import { BRAND } from "@/assets/themes/naive.common";
import type { SlideLayout } from "@/types/SlideLayout";

export interface SlideAction {
  label: string;
  icon: Icon;
  externalLink: string;
  /** Prend la couleur de la diapo */
  primary?: boolean;
}

export interface SlideItem {
  id: string;
  title: string;
  description: string;
  layout: SlideLayout;
  /** Aplat sur lequel les textes blancs sont posés ; le bouton principal en tire sa couleur */
  color: string;
  videoSrc?: string;
  /** Second média, du côté opposé au texte : dispositions "left" et "right" seulement */
  subjectSrc?: string;
  /** Diapo des Starbreakers : logo sur la carte du ciel, et les couleurs du site au lieu de `color` */
  brand?: boolean;
  actions: SlideAction[];
}

export const SLIDE_ITEMS: SlideItem[] = [
  {
    id: "starbreakers",
    title: "Les Starbreakers",
    description: "Une grande famille ouverte à tous, surtout aux plus marrants !",
    layout: "center",
    color: BRAND.brandDeepColor,
    brand: true,
    actions: [
      {
        label: "Rejoindre",
        icon: IconLogin2,
        externalLink: "https://discord.gg/starbreakers",
        primary: true,
      },
    ],
  },
  {
    id: "valorant",
    title: "Valorant",
    description:
      "Prouvez la supériorité de votre expérience avec style dans une compétition mondiale. Avec une seule vie par manche, vous devrez réfléchir plus vite que votre adversaire pour survivre.",
    layout: "right",
    color: "#6f1e25",
    videoSrc:
      "https://cmsassets.rgpub.io/sanity/files/dsfx7636/news/409ab2fc369ba5e1fe50bac10c6676d7d1365a9f.mp4",
    subjectSrc:
      "https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/1d62a3751be9d7abfce84da8ca89be7d79f07fed-1232x1232.png",
    actions: [
      {
        label: "Jouez gratuitement",
        icon: IconDownload,
        externalLink: "https://playvalorant.com/fr-fr/platform-selection/",
        primary: true,
      },
      {
        label: "En savoir plus",
        icon: IconExternalLink,
        externalLink: "https://playvalorant.com/fr-fr/",
      },
    ],
  },
  {
    id: "battlefield-2042",
    title: "Battlefield 2042",
    description:
      "Emmenez votre meilleure escouade et replongez dans Contrôle, un mode de combat interarmées à 24 contre 24.",
    layout: "banner",
    color: "#243f54",
    videoSrc:
      "https://media.contentapi.ea.com/content/dam/battlefield/battlefield-2042/season-5/homepage/videos/2023/06/bf-2042-s5-mse-section-hero-video-s-xs.webm",
    actions: [
      {
        label: "Acheter",
        icon: IconShoppingCart,
        externalLink: "https://store.steampowered.com/app/1517290/Battlefield_2042/",
        primary: true,
      },
      {
        label: "En savoir plus",
        icon: IconExternalLink,
        externalLink: "https://www.ea.com/fr-fr/games/battlefield/battlefield-2042",
      },
    ],
  },
  {
    id: "league-of-legends",
    title: "League of Legends",
    description:
      "Un jeu de stratégie en équipe, où chaque joueur incarne un champion aux pouvoirs uniques.",
    layout: "banner",
    color: "#2a3f42",
    videoSrc: "/games/lol/lol_trailer.webm",
    actions: [
      {
        label: "Rejoindre la faille",
        icon: IconDownload,
        externalLink: "https://www.leagueoflegends.com/fr-fr/download/",
        primary: true,
      },
      {
        label: "En savoir plus",
        icon: IconExternalLink,
        externalLink: "https://leagueoflegends.com",
      },
    ],
  },
  {
    id: "gta-online",
    title: "GTA Online",
    description:
      "Un jeu d'action-aventure en monde ouvert, fondez votre empire criminel et devenez le plus grand entrepreneur de Los Santos.",
    layout: "left",
    color: "#4a3929",
    videoSrc: "/games/gta/gtav_trailer.webm",
    subjectSrc: "/games/gta/gta_characters.png",
    actions: [
      {
        label: "Acheter",
        icon: IconShoppingCart,
        externalLink: "https://store.steampowered.com/app/271590/Grand_Theft_Auto_V/",
        primary: true,
      },
      {
        label: "En savoir plus",
        icon: IconExternalLink,
        externalLink: "https://www.rockstargames.com/V/",
      },
    ],
  },
];
