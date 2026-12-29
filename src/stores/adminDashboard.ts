import { defineStore } from "pinia";
import { ref } from "vue";
import { supabase } from "@/utils/supabaseClient";

export interface MemberStats {
  total: number;
  /** Inscrits ces 30 derniers jours */
  recent: number;
  /** Connectés ces 7 derniers jours */
  active: number;
  unconfirmed: number;
  disabled: number;
  /** Inscriptions des 12 dernières semaines, la plus ancienne en premier */
  signups: { week: string; count: number }[];
}

// Chiffres du tableau de bord du back office
export const useAdminDashboardStore = defineStore("adminDashboard", () => {
  const members = ref<MemberStats>();

  async function loadMembers() {
    const { data } = await supabase.rpc("member_stats");

    members.value = data ?? undefined;
  }

  return { members, loadMembers };
});
