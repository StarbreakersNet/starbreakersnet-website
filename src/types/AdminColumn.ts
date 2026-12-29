import type { SkeletonMedia } from "@/types/SkeletonMedia";

/** Une colonne d'AdminTable. Son contenu est le slot `cell-<key>` */
export interface AdminColumn {
  key: string;
  title: string;
  width?: number;
  minWidth?: number;
  sortable?: boolean;
  /** Toujours affichée, même sur téléphone */
  main?: boolean;
  /** Masquée tant qu'elle n'est pas choisie dans "Colonnes" */
  hidden?: boolean;
  /** Image au début de la cellule, pour garder sa place pendant le chargement */
  media?: SkeletonMedia;
}
