import type { Permission } from "@/types/Permission";

export interface AdminSection {
  routeName: string;
  label: string;
  permission: Permission;
}

export const ADMIN_SECTIONS: AdminSection[] = [
  { routeName: "admin-slides", label: "Carrousel", permission: "slides" },
  { routeName: "admin-apps", label: "Apps", permission: "apps" },
  { routeName: "admin-members", label: "Membres", permission: "members.read" },
  { routeName: "admin-roles", label: "Profils", permission: "roles" },
];
