import {
  IconAdjustments,
  IconApps,
  IconCalendarEvent,
  IconHistory,
  IconLayoutDashboard,
  IconPhoto,
  IconShieldLock,
  IconSlideshow,
  IconSpeakerphone,
  IconUsers,
  type Icon,
} from "@tabler/icons-vue";
import type { Permission } from "@/types/Permission";

export interface AdminModule {
  /** Route de l'écran principal */
  routeName: string;
  label: string;
  icon: Icon;
  /** Absent si tous les membres qui ont accès au back office le voient */
  permission?: Permission;
  /** Ce que propose le bouton "Créer" */
  creation?: { routeName: string; label: string };
}

export interface AdminModuleGroup {
  /** Absent pour le premier groupe, sans titre */
  label?: string;
  modules: AdminModule[];
}

/** Un module ajouté ici apparaît dans la navigation, la recherche et le bouton "Créer" */
export const ADMIN_MODULE_GROUPS: AdminModuleGroup[] = [
  {
    modules: [
      { routeName: "admin-dashboard", label: "Tableau de bord", icon: IconLayoutDashboard },
    ],
  },
  {
    label: "Contenu",
    modules: [
      {
        routeName: "admin-slides",
        label: "Carrousel",
        icon: IconSlideshow,
        permission: "slides",
        creation: { routeName: "admin-slide-new", label: "Diapo" },
      },
      {
        routeName: "admin-apps",
        label: "Apps du menu",
        icon: IconApps,
        permission: "apps",
        creation: { routeName: "admin-app-new", label: "App" },
      },
      {
        routeName: "admin-announcements",
        label: "Annonces",
        icon: IconSpeakerphone,
        permission: "announcements",
        creation: { routeName: "admin-announcement-new", label: "Annonce" },
      },
      {
        routeName: "admin-events",
        label: "Événements",
        icon: IconCalendarEvent,
        permission: "events",
        creation: { routeName: "admin-event-new", label: "Événement" },
      },
      {
        routeName: "admin-gallery",
        label: "Galerie",
        icon: IconPhoto,
        permission: "gallery",
      },
    ],
  },
  {
    label: "Communauté",
    modules: [
      {
        routeName: "admin-members",
        label: "Membres",
        icon: IconUsers,
        permission: "members.read",
      },
    ],
  },
  {
    label: "Administration",
    modules: [
      {
        routeName: "admin-roles",
        label: "Profils de droits",
        icon: IconShieldLock,
        permission: "roles",
        creation: { routeName: "admin-role-new", label: "Profil de droits" },
      },
      { routeName: "admin-log", label: "Journal", icon: IconHistory, permission: "log" },
      {
        routeName: "admin-settings",
        label: "Réglages du site",
        icon: IconAdjustments,
        permission: "settings",
      },
    ],
  },
];
