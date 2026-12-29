import { APP_LOCALE } from "@/utils/locale";

/** Trie des lignes selon une colonne, précédée d'un tiret pour l'ordre décroissant ; sans colonne, ne change rien */
export function sortRows<T extends object>(rows: T[], sort: string): T[] {
  const key = sort.replace(/^-/, "") as keyof T;
  const direction = sort.startsWith("-") ? -1 : 1;

  return key ? [...rows].sort((a, b) => direction * compare(a[key], b[key])) : rows;
}

function compare(a: unknown, b: unknown) {
  return String(a).localeCompare(String(b), APP_LOCALE, { numeric: true });
}
