import type { PostgrestError } from "@supabase/supabase-js";
import { defineStore } from "pinia";
import { useAppMessage } from "@/composables/useAppMessage";
import type { MatchResult } from "@/types/Tournament";
import { supabase } from "@/utils/supabaseClient";

/** Refus de la base, par leur "hint" */
const REFUSALS: Record<string, string> = {
  drawn: "L'arbre est déjà créé : supprimez-le pour changer les équipes",
  next_played: "Le match suivant est déjà joué : effacez d'abord son résultat",
};

// Tournois vus par les organisateurs
export const useAdminTournamentsStore = defineStore("adminTournaments", () => {
  const message = useAppMessage();

  function showResult(error: PostgrestError | null, success: string, failure: string) {
    if (error) {
      message.error(REFUSALS[error.hint ?? ""] ?? failure);
    } else {
      message.success(success);
    }
  }

  /** Crée l'arbre avec ces équipes, de haut en bas, et ferme les inscriptions */
  async function draw(eventId: string, teamIds: string[]) {
    const { error } = await supabase.rpc("draw_tournament", {
      of_event: eventId,
      team_ids: teamIds,
    });

    showResult(error, "Arbre créé", "Impossible de créer l'arbre");
  }

  async function clearDraw(eventId: string) {
    const { error } = await supabase.rpc("clear_tournament_draw", { of_event: eventId });

    showResult(error, "Arbre supprimé", "Impossible de supprimer l'arbre");
  }

  async function removeTeam(teamId: string) {
    const { error } = await supabase.rpc("remove_tournament_team", { of_team: teamId });

    showResult(error, "Équipe supprimée", "Impossible de supprimer cette équipe");
  }

  async function setResult(matchId: string, { scoreA, scoreB, winner }: MatchResult) {
    const { error } = await supabase.rpc("set_match_result", {
      of_match: matchId,
      new_score_a: scoreA,
      new_score_b: scoreB,
      new_winner: winner,
    });

    showResult(error, "Résultat enregistré", "Impossible d'enregistrer ce résultat");

    return !error;
  }

  return {
    draw,
    clearDraw,
    removeTeam,
    setResult,
  };
});
