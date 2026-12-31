import type { PostgrestError } from "@supabase/supabase-js";
import { defineStore } from "pinia";
import { useAppMessage } from "@/composables/useAppMessage";
import type { TournamentTeam } from "@/types/Tournament";
import { supabase } from "@/utils/supabaseClient";

/** Refus de la base, par leur "hint" */
const REFUSALS: Record<string, string> = {
  closed: "Les inscriptions sont closes",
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
    createTeam,
    joinTeam,
    removePlayer,
  };
});
