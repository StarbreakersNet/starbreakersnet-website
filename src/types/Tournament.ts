/** Ce qu'un tournoi ajoute à son événement */
export interface Tournament {
  /** 1 pour un tournoi en 1 contre 1 */
  teamSize: number;
  teamsMax: number;
  /** Fin des inscriptions, ou null si c'est le début de l'événement */
  closesAt: string | null;
  teamCount: number;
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
