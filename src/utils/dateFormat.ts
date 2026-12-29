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
