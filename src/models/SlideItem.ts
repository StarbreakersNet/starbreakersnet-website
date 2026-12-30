import { BRAND } from "@/assets/themes/naive.common";
import type { IconDrawing } from "@/types/IconDrawing";
import type { SlideLayout } from "@/types/SlideLayout";

export interface SlideAction {
  label: string;
  icon: IconDrawing;
  link: string;
  /** Prend la couleur de la diapo */
  primary: boolean;
}

export interface SlideItem {
  id: string;
  title: string;
  description: string;
  layout: SlideLayout;
  /** Aplat sur lequel les textes blancs sont posés ; le bouton principal en tire sa couleur */
  color: string;
  videoSrc: string | null;
  /** Second média, du côté opposé au texte : dispositions "left" et "right" seulement */
  subjectSrc: string | null;
  /** Diapo des Starbreakers : logo sur la carte du ciel, bouton jaune */
  brand: boolean;
  actions: SlideAction[];
}

/** Seule diapo de l'accueil quand la base ne répond pas, ou qu'aucune diapo n'est en ligne */
export const BRAND_SLIDE: SlideItem = {
  id: "starbreakers",
  title: "Les Starbreakers",
  description: "Une grande famille ouverte à tous, surtout aux plus marrants !",
  layout: "center",
  color: BRAND.brandDeepColor,
  videoSrc: null,
  subjectSrc: null,
  brand: true,
  actions: [
    {
      label: "Rejoindre",
      icon: {
        name: "login-2",
        filled: false,
        paths: [
          { d: "M9 8v-2a2 2 0 0 1 2 -2h7a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-7a2 2 0 0 1 -2 -2v-2" },
          { d: "M3 12h13l-3 -3" },
          { d: "M13 15l3 -3" },
        ],
      },
      link: "https://discord.gg/aVAqbsH2Ca",
      primary: true,
    },
  ],
};
