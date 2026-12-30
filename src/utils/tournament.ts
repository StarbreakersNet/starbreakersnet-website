import type { AgendaEvent, EventState } from "@/types/AgendaEvent";
import type { Tournament, TournamentTeam } from "@/types/Tournament";

export function isSolo({ teamSize }: Tournament) {
  return teamSize === 1;
}

/** "En 1 contre 1", "Par équipes de 3" */
export function describeFormat(tournament: Tournament) {
  return isSolo(tournament) ? "En 1 contre 1" : `Par équipes de ${tournament.teamSize}`;
}

/** "Complet, 8 équipes", "3 équipes inscrites sur 8" ou, une fois le tournoi passé, "8 équipes" */
export function describeTeams(tournament: Tournament, state: EventState) {
  const { teamCount, teamsMax } = tournament;
  const unit = isSolo(tournament) ? "joueur" : "équipe";
  const plural = teamCount > 1 ? "s" : "";
  const teams = `${teamCount} ${unit}${plural}`;

  if (state === "ended" || state === "cancelled") {
    return teams;
  }
  return teamCount < teamsMax
    ? `${teams} inscrit${isSolo(tournament) ? "" : "e"}${plural} sur ${teamsMax}`
    : `Complet, ${teams}`;
}

/** Fin des inscriptions */
export function getClosingDate({ startsAt, tournament }: AgendaEvent) {
  return tournament?.closesAt && tournament.closesAt < startsAt ? tournament.closesAt : startsAt;
}

export function isComplete({ players }: TournamentTeam, { teamSize }: Tournament) {
  return !!players && players.length >= teamSize;
}
