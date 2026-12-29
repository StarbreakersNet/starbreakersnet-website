import type { Permission } from "@/types/Permission";

export interface PermissionOption {
  value: Permission;
  label: string;
  /** Droit sans lequel celui-ci ne sert à rien */
  requires?: Permission;
}

export const PERMISSION_OPTIONS: PermissionOption[] = [
  { value: "slides", label: "Gérer le carrousel" },
  { value: "apps", label: "Gérer les apps du menu" },
  { value: "members.read", label: "Voir les membres et leur email" },
  { value: "members.disable", label: "Désactiver un compte", requires: "members.read" },
  { value: "members.delete", label: "Supprimer un compte", requires: "members.read" },
  { value: "roles", label: "Gérer les profils et les donner aux membres" },
];
