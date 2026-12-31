import type { AgendaEvent, EventState } from "@/types/AgendaEvent";
import { describeTeams } from "@/utils/tournament";

function countWith(count: number, one: string, many: string) {
  return `${count} ${count > 1 ? many : one}`;
}

export function isFull({ seats, registeredCount }: AgendaEvent) {
  return seats !== null && registeredCount >= seats;
}

/** "5 places restantes sur 16", "Complet, 2 en attente" ou, une fois l'événement passé, "12 inscrits" */
export function describeSeats(
  { seats, registeredCount, tournament }: AgendaEvent,
  state: EventState
) {
  if (tournament) {
    return describeTeams(tournament, state);
  }

  const registered = countWith(registeredCount, "inscrit", "inscrits");

  if (state === "ended" || state === "cancelled") {
    return registered;
  }
  if (seats === null) {
    return registeredCount ? `Places illimitées, ${registered}` : "Places illimitées";
  }
  if (registeredCount < seats) {
    return `${countWith(seats - registeredCount, "place restante", "places restantes")} sur ${seats}`;
  }
  return registeredCount > seats ? `Complet, ${registeredCount - seats} en attente` : "Complet";
}
