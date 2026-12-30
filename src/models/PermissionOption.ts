import type { Permission } from "@/types/Permission";

export interface PermissionOption {
  value: Permission;
  label: string;
  detail: string;
  /** Droit sans lequel celui-ci ne sert à rien */
  requires?: Permission;
}

export interface PermissionGroup {
  label: string;
  options: PermissionOption[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    label: "Contenu",
    options: [
      {
        value: "slides",
        label: "Carrousel",
        detail: "Ajouter, modifier, ordonner et supprimer les diapos",
      },
      {
        value: "apps",
        label: "Apps du menu",
        detail: "Ajouter, modifier, ordonner et supprimer les apps",
      },
      {
        value: "announcements",
        label: "Annonces",
        detail: "Écrire, programmer et supprimer les annonces de l'accueil",
      },
      {
        value: "events",
        label: "Événements",
        detail: "Créer, modifier, annuler et supprimer les événements",
      },
      {
        value: "gallery",
        label: "Galerie",
        detail: "Valider, refuser et retirer les captures et les clips des membres",
      },
    ],
  },
  {
    label: "Communauté",
    options: [
      {
        value: "members.read",
        label: "Voir les membres",
        detail: "Liste et fiches, avec leur email",
      },
      {
        value: "members.disable",
        label: "Désactiver un compte",
        detail: "Bloquer la connexion d'un membre, puis la rétablir",
        requires: "members.read",
      },
      {
        value: "members.delete",
        label: "Supprimer un compte",
        detail: "Définitif",
        requires: "members.read",
      },
    ],
  },
  {
    label: "Administration",
    options: [
      {
        value: "roles",
        label: "Profils de droits",
        detail: "Créer des profils et les donner aux membres",
      },
      { value: "log", label: "Journal", detail: "Voir qui a fait quoi dans le back office" },
      {
        value: "settings",
        label: "Réglages du site",
        detail: "Maintenance et liens du site, et voir le site pendant une maintenance",
      },
    ],
  },
];

export const PERMISSION_OPTIONS = PERMISSION_GROUPS.flatMap(({ options }) => options);
