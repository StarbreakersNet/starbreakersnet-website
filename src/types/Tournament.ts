/** Ce qu'un tournoi ajoute à son événement */
export interface Tournament {
  /** 1 pour un tournoi en 1 contre 1 */
  teamSize: number;
  teamsMax: number;
  /** Fin des inscriptions, ou null si c'est le début de l'événement */
  closesAt: string | null;
  teamCount: number;
  /** L'arbre existe : les équipes ne changent plus */
  drawn: boolean;
  /** Nom de l'équipe, ou pseudo du joueur. Null tant que la finale n'est pas jouée */
  winner: string | null;
}

export interface TournamentPlayer {
  /** Son inscription, pas son compte */
  id: number;
  username: string;
  tag: number;
  mine: boolean;
}

export interface TournamentTeam {
  id: string;
  /** Le pseudo du joueur, en 1 contre 1 */
  name: string;
  /** Pour rejoindre l'équipe. Donné seulement à ses joueurs et aux organisateurs */
  code: string | null;
  mine: boolean;
  /** Le capitaine d'abord. Null pour un visiteur, qui ne voit pas les joueurs */
  players: TournamentPlayer[] | null;
}

export type MatchSide = "a" | "b";

export interface TournamentMatch {
  id: string;
  /** 1 pour le premier tour */
  round: number;
  /** De haut en bas, à partir de 0 */
  position: number;
  /** Identifiant de l'équipe, null tant qu'elle n'est pas connue */
  teamA: string | null;
  teamB: string | null;
  scoreA: number | null;
  scoreB: number | null;
  winner: MatchSide | null;
  /** L'équipe A n'a pas d'adversaire et passe au tour suivant */
  bye: boolean;
}

/** Un gagnant sans score a gagné par forfait. Tout à null efface le résultat */
export type MatchResult = Pick<TournamentMatch, "scoreA" | "scoreB" | "winner">;
