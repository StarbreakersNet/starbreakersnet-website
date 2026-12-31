import type { AgendaEvent } from "@/types/AgendaEvent";

/** Une ligne de la table `events`, telle que l'API la renvoie */
export interface EventRow {
  id: string;
  published: boolean;
  cancelled: boolean;
  title: string;
  game: string;
  description: string;
  image_src: string | null;
  place: string;
  starts_at: string;
  ends_at: string;
  seats: number | null;
  registered_count: number;
}

/** `registered_count` est calculée par la base : "*" ne la demande pas */
export const EVENT_COLUMNS = "*, registered_count";

export function toEvent(row: EventRow): AgendaEvent {
  return {
    id: row.id,
    published: row.published,
    cancelled: row.cancelled,
    title: row.title,
    game: row.game,
    description: row.description,
    imageSrc: row.image_src,
    place: row.place,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    seats: row.seats,
    registeredCount: row.registered_count,
  };
}
