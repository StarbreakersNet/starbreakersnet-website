import { ADMIN_MODULE_GROUPS } from "@/models/AdminModule";
import type { Permission } from "@/types/Permission";

export function findAdminModule(routeName?: string) {
  for (const { label, modules } of ADMIN_MODULE_GROUPS) {
    const module = modules.find(item => item.routeName === routeName);

    if (module) {
      return { group: label, module };
    }
  }
}

/** Les modules ouverts à qui a ces droits, sans les groupes qui se retrouvent vides */
export function getAllowedGroups(can: (permission: Permission) => boolean) {
  return ADMIN_MODULE_GROUPS.map(group => ({
    ...group,
    modules: group.modules.filter(({ permission }) => !permission || can(permission)),
  })).filter(({ modules }) => modules.length);
}
