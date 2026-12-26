import { BRAND } from "@/assets/themes/naive.common";

export interface LogoVersion {
  title: string;
  description: string;
  file: string;
  /** Fond de l'aperçu, une valeur CSS */
  background: string;
}

export const LOGO_VERSIONS: LogoVersion[] = [
  {
    title: "Jaune",
    description: "Sur le bordeaux : la version par défaut",
    file: "/logo/logo-jaune.svg",
    background: BRAND.brandPrimaryColor,
  },
  {
    title: "Bordeaux",
    description: "Documents et fonds clairs",
    file: "/logo/logo-bordeaux.svg",
    background: "#fff",
  },
  {
    title: "Blanc",
    description: "Sur la couleur d'un partenaire, une affiche",
    file: "/logo/logo-blanc.svg",
    background: "#2c3282",
  },
  {
    title: "Noir",
    description: "Impression en une couleur",
    file: "/logo/logo-noir.svg",
    background: "#fff",
  },
  {
    title: "Icône",
    description: "Icône d'app, coins arrondis",
    file: "/logo/logo-arrondi.svg",
    background: BRAND.brandDeepColor,
  },
  {
    title: "Étoile seule",
    description: "En dessous de 48 px",
    file: "/logo/etoile-jaune.svg",
    background: BRAND.brandPrimaryColor,
  },
  {
    title: "Anneau jaune",
    description: "Sur les écrans Starbreakers",
    file: "/logo/anneau-jaune.svg",
    background: BRAND.brandPrimaryColor,
  },
  {
    title: "Anneau blanc",
    description: "Sur la diapo d'une app",
    file: "/logo/anneau-blanc.svg",
    background: "#2c3282",
  },
];
