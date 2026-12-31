import type { AgendaEvent } from "@/types/AgendaEvent";
import type { Tournament } from "@/types/Tournament";

export interface TournamentRow {
  team_size: number;
  teams_max: number;
  closes_at: string | null;
  team_count: number;
  drawn: boolean;
  winner: string | null;
}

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
  tournament: TournamentRow | null;
}

/** Les deux dernières sont calculées par la base : "*" ne les demande pas */
export const EVENT_COLUMNS = "*, registered_count, tournament";

function toTournament(row: TournamentRow): Tournament {
  return {
    teamSize: row.team_size,
    teamsMax: row.teams_max,
    closesAt: row.closes_at,
    teamCount: row.team_count,
    drawn: row.drawn,
    winner: row.winner,
  };
}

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
    tournament: row.tournament && toTournament(row.tournament),
  };
}
