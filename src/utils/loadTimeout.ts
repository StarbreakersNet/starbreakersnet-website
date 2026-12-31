/** Au-delà, en millisecondes, le site s'affiche sans attendre la base */
export const LOAD_TIMEOUT = 5000;

export async function waitInTime(loading: Promise<unknown>) {
  const late = Symbol("late");
  const timeout = new Promise(resolve => setTimeout(() => resolve(late), LOAD_TIMEOUT));

  return (await Promise.race([loading, timeout])) !== late;
}

/** supabase-js donne le statut 0 à une requête qui n'aboutit pas */
export function isUnreachable(status: number) {
  return status === 0 || status >= 500;
}
