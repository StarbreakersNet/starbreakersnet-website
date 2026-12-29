import { defineStore } from "pinia";
import type { AdminLogAction, AdminLogEntry } from "@/types/AdminLogEntry";
import { supabase } from "@/utils/supabaseClient";

export interface AdminLogQuery {
  search?: string;
  module?: string;
  /** Membre qui a fait l'action */
  actor?: string;
  /** Élément concerné */
  target?: string;
  page?: number;
}

interface AdminLogRow {
  id: string;
  at: string;
  actor_id: string | null;
  actor_name: string;
  module: string;
  action: AdminLogAction;
  target_id: string | null;
  target_name: string;
  detail: string | null;
  total: number;
}

function toEntry(row: AdminLogRow): AdminLogEntry {
  return {
    id: row.id,
    at: row.at,
    actorId: row.actor_id,
    actorName: row.actor_name,
    module: row.module,
    action: row.action,
    targetId: row.target_id,
    targetName: row.target_name,
    detail: row.detail,
  };
}

// Journal du back office : qui a fait quoi, écrit par la base elle-même
export const useAdminLogStore = defineStore("adminLog", () => {
  /** Renvoie null si le journal n'a pas pu être lu */
  async function fetchEntries(query: AdminLogQuery) {
    const { data, error } = await supabase.rpc("list_admin_log", query);
    const rows = (data ?? []) as AdminLogRow[];

    return error ? null : { entries: rows.map(toEntry), total: rows[0]?.total ?? 0 };
  }

  return { fetchEntries };
});
