import { DateTime } from "luxon";
import type { AgendaEvent } from "@/types/AgendaEvent";
import { kebabCase } from "lodash";

/** Longueur d'une ligne, en octets, au-delà de laquelle le format iCalendar demande de la couper */
const LINE_MAX = 75;

function formatDate(date: string) {
  return DateTime.fromISO(date, { zone: "utc" }).toFormat("yyyyMMdd'T'HHmmss'Z'");
}

function escapeText(text: string) {
  return text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
}

/** La suite d'une ligne coupée commence par une espace */
function foldLine(line: string) {
  const encoder = new TextEncoder();
  let folded = "";
  let length = 0;

  for (const char of line) {
    const size = encoder.encode(char).length;

    if (length + size > LINE_MAX) {
      folded += "\r\n ";
      length = 1;
    }
    folded += char;
    length += size;
  }

  return folded;
}

/** L'événement au format iCalendar (.ics), que lisent tous les agendas */
export function createCalendarFile(event: AgendaEvent, url: string) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//StarbreakersNet//Agenda//FR",
    "BEGIN:VEVENT",
    `UID:${event.id}@starbreakers.net`,
    `DTSTAMP:${formatDate(new Date().toISOString())}`,
    `DTSTART:${formatDate(event.startsAt)}`,
    `DTEND:${formatDate(event.endsAt)}`,
    `SUMMARY:${escapeText(event.title)}`,
    ...(event.place ? [`LOCATION:${escapeText(event.place)}`] : []),
    ...(event.description ? [`DESCRIPTION:${escapeText(event.description)}`] : []),
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return new File(
    [lines.map(line => `${foldLine(line)}\r\n`).join("")],
    `${kebabCase(event.title) || "evenement"}.ics`,
    { type: "text/calendar" }
  );
}
