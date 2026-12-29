import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import type { Permission } from "@/types/Permission";
import type { Role, RoleDraft } from "@/types/Role";
import { supabase } from "@/utils/supabaseClient";

interface RoleRow {
  id: string;
  name: string;
  permissions: Permission[];
  full_access: boolean;
  members: number;
  grantable: boolean;
  editable: boolean;
}

// Codes de Postgres
const DUPLICATE_CODE = "23505";
const STILL_USED_CODE = "23503";

function toRole(row: RoleRow): Role {
  return {
    id: row.id,
    name: row.name,
    permissions: row.permissions,
    fullAccess: row.full_access,
    members: row.members,
    grantable: row.grantable,
    editable: row.editable,
  };
}

// Profils de droits du back office
export const useRolesStore = defineStore("roles", () => {
  const message = useAppMessage();

  const roles = ref<Role[]>([]);
  const failed = ref(false);

  async function load() {
    const { data, error } = await supabase.rpc("list_roles");

    failed.value = !!error;
    if (data) {
      roles.value = (data as RoleRow[]).map(toRole);
    }
  }

  /** Enregistre un profil, nouveau si `id` est null, et renvoie son identifiant si tout s'est bien passé */
  async function save(id: string | null, draft: RoleDraft): Promise<string | null> {
    const { data, error } = await supabase.rpc("save_role", {
      saved_role_id: id,
      role_name: draft.name,
      role_permissions: draft.permissions,
    });

    if (error) {
      message.error(
        error.code === DUPLICATE_CODE
          ? "Un profil porte déjà ce nom"
          : "Impossible d'enregistrer le profil"
      );
      return null;
    }

    message.success("Profil enregistré");
    await load();
    return data as string;
  }

  async function remove(role: Role) {
    const { error } = await supabase.rpc("delete_role", { deleted_role_id: role.id });

    if (error) {
      message.error(
        error.code === STILL_USED_CODE
          ? "Ce profil est encore donné à un membre"
          : "Impossible de supprimer le profil"
      );
    } else {
      message.success("Profil supprimé");
    }
    await load();
    return !error;
  }

  return {
    roles,
    failed,
    load,
    save,
    remove,
  };
});
