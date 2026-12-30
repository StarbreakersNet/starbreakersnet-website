import type { PostgrestError } from "@supabase/supabase-js";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import type { Member } from "@/types/Member";
import type { Role } from "@/types/Role";
import { supabase } from "@/utils/supabaseClient";

interface MemberRow {
  id: string;
  username: string;
  tag: number;
  first_name: string | null;
  last_name: string | null;
  email: string;
  confirmed: boolean;
  disabled: boolean;
  created_at: string;
  last_sign_in_at: string | null;
  role_id: string | null;
  role_name: string | null;
  total: number;
}

function toMember(row: MemberRow): Member {
  return {
    id: row.id,
    username: row.username,
    tag: row.tag,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    confirmed: row.confirmed,
    disabled: row.disabled,
    createdAt: row.created_at,
    lastSignInAt: row.last_sign_in_at,
    roleId: row.role_id,
    roleName: row.role_name,
  };
}

export interface MemberQuery {
  search: string;
  view: string;
  /** Profil de droits, vide pour tous */
  role: string;
  /** Colonne, précédée d'un tiret pour l'ordre décroissant */
  sort: string;
  page: number;
}

export type MemberCounts = Record<"all" | "roles" | "unconfirmed" | "disabled", number>;

// Membres du site, vus par le back office
export const useMembersStore = defineStore("members", () => {
  const message = useAppMessage();

  const members = ref<Member[]>([]);
  const total = ref(0);
  const counts = ref<MemberCounts>();
  const failed = ref(false);

  let lastRequest = 0;

  async function load(query: MemberQuery) {
    const request = ++lastRequest;
    const { data, error } = await supabase.rpc("list_members", query);

    // La réponse d'une recherche déjà remplacée par une autre arrive parfois après elle
    if (request === lastRequest) {
      const rows = (data ?? []) as MemberRow[];

      failed.value = !!error;
      members.value = rows.map(toMember);
      total.value = rows[0]?.total ?? 0;
    }
  }

  async function loadCounts() {
    const { data } = await supabase.rpc("count_members");

    counts.value = data ?? undefined;
  }

  /** Une recherche à part, qui ne change pas la liste affichée */
  async function search(query: Partial<MemberQuery>): Promise<Member[]> {
    const { data } = await supabase.rpc("list_members", query);

    return ((data ?? []) as MemberRow[]).map(toMember);
  }

  async function fetchOne(memberId: string): Promise<Member | null> {
    const { data } = await supabase.rpc("get_member", { member_id: memberId });

    return data ? toMember(data as MemberRow) : null;
  }

  function showError(error: PostgrestError, fallback: string) {
    message.error(
      error.hint === "has_role" ? "Retirez d'abord le profil de droits de ce membre" : fallback
    );
  }

  async function setDisabled(member: Member, disabled: boolean) {
    const { error } = await supabase.rpc("set_member_disabled", {
      member_id: member.id,
      disabled,
    });

    if (error) {
      showError(error, "Impossible de modifier ce compte");
    } else {
      member.disabled = disabled;
      message.success(disabled ? "Compte désactivé" : "Compte réactivé");
    }
  }

  async function remove(member: Member) {
    const { error } = await supabase.rpc("delete_member", { member_id: member.id });

    if (error) {
      showError(error, "Impossible de supprimer ce compte");
    } else {
      message.success("Compte supprimé");
    }

    return !error;
  }

  /** Donne un profil de droits au membre, ou le lui retire si `role` est absent */
  async function setRole(member: Member, role?: Role) {
    const { error } = await supabase.rpc("set_member_role", {
      member_id: member.id,
      new_role_id: role?.id ?? null,
    });

    if (error) {
      message.error("Impossible de changer le profil de ce membre");
    } else {
      member.roleId = role?.id ?? null;
      member.roleName = role?.name ?? null;
      message.success(role ? `Profil "${role.name}" donné` : "Profil retiré");
    }
  }

  return {
    members,
    total,
    counts,
    failed,
    load,
    loadCounts,
    search,
    fetchOne,
    setDisabled,
    setRole,
    remove,
  };
});
