import type { PostgrestError } from "@supabase/supabase-js";
import { defineStore } from "pinia";
import { useAppMessage } from "@/composables/useAppMessage";
import type { MatchSide, TournamentMatch, TournamentTeam } from "@/types/Tournament";
import { supabase } from "@/utils/supabaseClient";

interface MatchRow {
  id: string;
  round: number;
  position: number;
  team_a: string | null;
  team_b: string | null;
  score_a: number | null;
  score_b: number | null;
  winner: MatchSide | null;
  bye: boolean;
}

/** Refus de la base, par leur "hint" */
const REFUSALS: Record<string, string> = {
  closed: "Les inscriptions sont closes",
  drawn: "L'arbre est déjà créé : les équipes ne changent plus",
  full: "Le tournoi est complet",
  registered: "Vous êtes déjà inscrit à ce tournoi",
  unknown_code: "Aucune équipe de ce tournoi n'a ce code",
  team_full: "Cette équipe est déjà complète",
};

/** Code de Postgres pour une valeur déjà prise */
const DUPLICATE = "23505";

// Équipes des tournois
export const useTournamentsStore = defineStore("tournaments", () => {
  const message = useAppMessage();

  function showError({ code, hint }: PostgrestError, fallback: string) {
    message.error(
      code === DUPLICATE ? "Une équipe a déjà ce nom" : (REFUSALS[hint ?? ""] ?? fallback)
    );
  }

  /** Null si elles ne se chargent pas */
  async function fetchTeams(eventId: string): Promise<TournamentTeam[] | null> {
    const { data, error } = await supabase.rpc("list_tournament_teams", { of_event: eventId });

    if (error) {
      message.error("Impossible de charger les équipes");
    }

    return data as TournamentTeam[] | null;
  }

  /** Les matchs de l'arbre, vide avant le tirage */
  async function fetchMatches(eventId: string): Promise<TournamentMatch[]> {
    const { data, error } = await supabase
      .from("tournament_matches")
      .select()
      .eq("event_id", eventId)
      .order("round")
      .order("position")
      .overrideTypes<MatchRow[]>();

    if (error) {
      message.error("Impossible de charger l'arbre");
    }

    return (data ?? []).map(row => ({
      id: row.id,
      round: row.round,
      position: row.position,
      teamA: row.team_a,
      teamB: row.team_b,
      scoreA: row.score_a,
      scoreB: row.score_b,
      winner: row.winner,
      bye: row.bye,
    }));
  }

  /** `name` est ignoré en 1 contre 1 */
  async function createTeam(eventId: string, name = "") {
    const { error } = await supabase.rpc("create_tournament_team", {
      of_event: eventId,
      team_name: name,
    });

    if (error) {
      showError(error, "Impossible de vous inscrire");
    } else {
      message.success("Inscription enregistrée");
    }
  }

  async function joinTeam(eventId: string, code: string) {
    const { error } = await supabase.rpc("join_tournament_team", {
      of_event: eventId,
      invite_code: code,
    });

    if (error) {
      showError(error, "Impossible de rejoindre cette équipe");
    } else {
      message.success("Vous avez rejoint l'équipe");
    }
  }

  async function removePlayer(playerId: number) {
    const { error } = await supabase.rpc("remove_tournament_player", { player_id: playerId });

    if (error) {
      showError(error, "Impossible de retirer ce joueur");
    } else {
      message.success("Équipe mise à jour");
    }
  }

  return {
    fetchTeams,
    fetchMatches,
    createTeam,
    joinTeam,
    removePlayer,
  };
});
