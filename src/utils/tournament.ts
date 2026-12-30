import type { AgendaEvent, EventState } from "@/types/AgendaEvent";
import type { MatchSide, Tournament, TournamentMatch, TournamentTeam } from "@/types/Tournament";

export function isSolo({ teamSize }: Tournament) {
  return teamSize === 1;
}

/** "En 1 contre 1", "Par équipes de 3" */
export function describeFormat(tournament: Tournament) {
  return isSolo(tournament) ? "En 1 contre 1" : `Par équipes de ${tournament.teamSize}`;
}

/** "Complet, 8 équipes", "3 équipes inscrites sur 8" ou, une fois l'arbre créé, "8 équipes" */
export function describeTeams(tournament: Tournament, state: EventState) {
  const { teamCount, teamsMax } = tournament;
  const unit = isSolo(tournament) ? "joueur" : "équipe";
  const plural = teamCount > 1 ? "s" : "";
  const teams = `${teamCount} ${unit}${plural}`;

  if (tournament.drawn || state === "ended" || state === "cancelled") {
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

/** Du dernier tour au premier */
const ROUND_NAMES = [
  "Finale",
  "Demi-finales",
  "Quarts de finale",
  "Huitièmes de finale",
  "Seizièmes de finale",
];

export interface TournamentRound {
  name: string;
  matches: TournamentMatch[];
}

/** Les matchs regroupés par tour, du premier à la finale */
export function groupByRound(matches: TournamentMatch[]): TournamentRound[] {
  const roundCount = Math.max(0, ...matches.map(({ round }) => round));

  return Array.from({ length: roundCount }, (_round, index) => ({
    name: ROUND_NAMES[roundCount - 1 - index]!,
    matches: matches.filter(({ round }) => round === index + 1),
  }));
}

export interface MatchSideContent {
  side: MatchSide;
  name: string;
  /** L'équipe est déjà connue */
  known: boolean;
  mine: boolean;
  score: number | null;
  won: boolean;
  lost: boolean;
  forfeited: boolean;
}

/** Les deux adversaires d'un match, prêts à afficher */
export function getMatchSides(match: TournamentMatch, teams: TournamentTeam[]): MatchSideContent[] {
  const { teamA, teamB, scoreA, scoreB, winner, bye } = match;

  function describe(side: MatchSide, teamId: string | null, score: number | null) {
    const team = teams.find(({ id }) => id === teamId);
    const lost = !!winner && winner !== side;

    return {
      side,
      name: team?.name ?? (bye ? "Exempt" : "À venir"),
      known: !!team,
      mine: !!team?.mine,
      score,
      won: winner === side && !bye,
      lost,
      forfeited: lost && !bye && score === null,
    };
  }

  return [describe("a", teamA, scoreA), describe("b", teamB, scoreB)];
}

/** Un résultat se saisit, ou se corrige, tant que le match suivant n'est pas joué */
export function isResultEditable(match: TournamentMatch, matches: TournamentMatch[]) {
  const next = matches.find(
    ({ round, position }) =>
      round === match.round + 1 && position === Math.floor(match.position / 2)
  );

  return !match.bye && !!match.teamA && !!match.teamB && !next?.winner;
}
