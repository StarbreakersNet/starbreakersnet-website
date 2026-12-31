import { DateTime } from "luxon";
import { APP_LOCALE } from "@/utils/locale";

/** "29 déc. 2026" */
export function formatDate(date: string) {
  return DateTime.fromISO(date).setLocale(APP_LOCALE).toLocaleString(DateTime.DATE_MED);
}

/** "29 déc. 2026, 07:51" */
export function formatDateTime(date: string) {
  return DateTime.fromISO(date).setLocale(APP_LOCALE).toLocaleString(DateTime.DATETIME_MED);
}

/** "il y a 3 heures" */
export function formatRelativeDate(date: string) {
  return DateTime.fromISO(date).setLocale(APP_LOCALE).toRelative() ?? "";
}

const LONG_DAY = { weekday: "long", day: "numeric", month: "long" } as const;

function formatDay(date: DateTime) {
  const isThisYear = date.hasSame(DateTime.now(), "year");

  return date.toLocaleString(isThisYear ? LONG_DAY : { ...LONG_DAY, year: "numeric" });
}

/** "Samedi 9 janvier, de 21:00 à 01:00", ou "Du samedi 9 janvier à 10:00 au dimanche 10 janvier à 18:00" */
export function formatDateRange(start: string, end: string) {
  const from = DateTime.fromISO(start).setLocale(APP_LOCALE);
  const to = DateTime.fromISO(end).setLocale(APP_LOCALE);
  const fromTime = from.toLocaleString(DateTime.TIME_SIMPLE);
  const toTime = to.toLocaleString(DateTime.TIME_SIMPLE);

  // Une soirée qui passe minuit reste celle de son premier jour
  const range =
    to.diff(from).as("hours") < 24
      ? `${formatDay(from)}, de ${fromTime} à ${toTime}`
      : `du ${formatDay(from)} à ${fromTime} au ${formatDay(to)} à ${toTime}`;

  return range.charAt(0).toUpperCase() + range.slice(1);
}
