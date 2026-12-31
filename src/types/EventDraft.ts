import type { MediaValue } from "@/types/MediaValue";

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
}
