import { DateTime } from "luxon";
import type { AgendaEvent } from "@/types/AgendaEvent";
import type { EventDraft, TournamentDraft } from "@/types/EventDraft";
import type { Tournament } from "@/types/Tournament";
import type { EventRow, TournamentRow } from "@/utils/eventRow";

// Alignés avec les contraintes de la table events (supabase/migrations)
export const EVENT_TITLE_MAX = 80;
export const EVENT_GAME_MAX = 60;
export const EVENT_DESCRIPTION_MAX = 3000;
export const EVENT_PLACE_MAX = 100;
export const EVENT_SEATS_MAX = 1000;

const START_HOUR = 21;
const DURATION_HOURS = 3;

/** Même jour de la semaine et même heure, la première fois que cette date est à venir */
function getNextWeek(date: string) {
  const start = DateTime.fromISO(date);
  const weeks = Math.floor(DateTime.now().diff(start).as("weeks")) + 1;

  return start.plus({ weeks: Math.max(weeks, 1) });
}

function toTournamentDraft({ teamSize, teamsMax, closesAt }: Tournament): TournamentDraft {
  return { teamSize, teamsMax, closesAt: closesAt ? Date.parse(closesAt) : null };
}

export function createEventDraft(event?: AgendaEvent): EventDraft {
  const start = DateTime.now().plus({ days: 7 }).startOf("day").set({ hour: START_HOUR });

  return {
    published: event?.published ?? false,
    cancelled: event?.cancelled ?? false,
    title: event?.title ?? "",
    game: event?.game ?? "",
    description: event?.description ?? "",
    image: { src: event?.imageSrc ?? null, file: null },
    place: event?.place ?? "",
    startsAt: event ? Date.parse(event.startsAt) : start.toMillis(),
    endsAt: event ? Date.parse(event.endsAt) : start.plus({ hours: DURATION_HOURS }).toMillis(),
    seats: event?.seats ?? null,
    tournament: event?.tournament ? toTournamentDraft(event.tournament) : null,
  };
}

/** Le même événement une autre semaine, en brouillon */
export function copyToDraft(event: AgendaEvent): EventDraft {
  const startsAt = getNextWeek(event.startsAt).toMillis();
  const duration = Date.parse(event.endsAt) - Date.parse(event.startsAt);
  const draft = createEventDraft(event);

  if (draft.tournament?.closesAt) {
    draft.tournament.closesAt += startsAt - Date.parse(event.startsAt);
  }

  return {
    ...draft,
    published: false,
    cancelled: false,
    startsAt,
    endsAt: startsAt + duration,
  };
}

export function toEventRow(
  draft: EventDraft,
  imageSrc: string | null
): Omit<EventRow, "id" | "registered_count" | "tournament"> {
  return {
    published: draft.published,
    cancelled: draft.cancelled,
    title: draft.title.trim(),
    game: draft.game.trim(),
    description: draft.description.trim(),
    image_src: imageSrc,
    place: draft.place.trim(),
    starts_at: new Date(draft.startsAt).toISOString(),
    ends_at: new Date(draft.endsAt).toISOString(),
    seats: draft.tournament ? null : draft.seats,
  };
}

export function toTournamentRow({
  teamSize,
  teamsMax,
  closesAt,
}: TournamentDraft): Pick<TournamentRow, "team_size" | "teams_max" | "closes_at"> {
  return {
    team_size: teamSize,
    teams_max: teamsMax,
    closes_at: closesAt === null ? null : new Date(closesAt).toISOString(),
  };
}
