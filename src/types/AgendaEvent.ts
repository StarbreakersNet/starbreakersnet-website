import type { Tournament } from "@/types/Tournament";

/** Un événement de l'agenda. "Event" est déjà le nom d'un type du navigateur */
export interface AgendaEvent {
  id: string;
  published: boolean;
  /** Sa fiche reste en ligne, marquée annulée */
  cancelled: boolean;
  title: string;
  game: string;
  description: string;
  imageSrc: string | null;
  place: string;
  startsAt: string;
  endsAt: string;
  /** Null si les places sont illimitées */
  seats: number | null;
  /** Liste d'attente comprise */
  registeredCount: number;
  /** Null pour un événement ordinaire */
  tournament: Tournament | null;
}

export type EventState = "draft" | "cancelled" | "upcoming" | "ongoing" | "ended";
