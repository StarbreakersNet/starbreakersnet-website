import type { Permission } from "@/types/Permission";

/** Un profil de droits du back office */
export interface Role {
  id: string;
  name: string;
  permissions: Permission[];
  /** Administrateur : tous les droits, y compris ceux à venir */
  fullAccess: boolean;
  /** Nombre de membres qui l'ont */
  members: number;
  /** Peut être donné ou retiré par le membre connecté */
  grantable: boolean;
  /** Peut être modifié ou supprimé par le membre connecté */
  editable: boolean;
}

export interface RoleDraft {
  name: string;
  permissions: Permission[];
}
