import type { MediaValue } from "@/types/MediaValue";

/** Réglages d'un tournoi en cours de modification */
export interface TournamentDraft {
  teamSize: number;
  teamsMax: number;
  /** En millisecondes, ou null si c'est le début de l'événement */
  closesAt: number | null;
}

/** Un événement en cours de modification */
export interface EventDraft {
  published: boolean;
  cancelled: boolean;
  title: string;
  game: string;
  description: string;
  image: MediaValue;
  place: string;
  /** En millisecondes, comme l'attend s-date-picker */
  startsAt: number;
  endsAt: number;
  /** Null si les places sont illimitées */
  seats: number | null;
  /** Null pour un événement ordinaire */
  tournament: TournamentDraft | null;
}
