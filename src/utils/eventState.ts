import type { AgendaEvent, EventState } from "@/types/AgendaEvent";

export function getEventState(
  { published, cancelled, startsAt, endsAt }: AgendaEvent,
  now: Date
): EventState {
  if (!published) {
    return "draft";
  }
  if (cancelled) {
    return "cancelled";
  }
  if (new Date(endsAt) <= now) {
    return "ended";
  }
  return new Date(startsAt) > now ? "upcoming" : "ongoing";
}
