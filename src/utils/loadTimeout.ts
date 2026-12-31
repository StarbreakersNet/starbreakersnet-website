/** Au-delà, en millisecondes, le site s'affiche sans attendre la base */
export const LOAD_TIMEOUT = 5000;

/** Attend `loading`, au plus LOAD_TIMEOUT : renvoie false au-delà. Sa réponse tardive sert quand même */
export async function waitInTime(loading: Promise<unknown>) {
  const late = Symbol("late");
  const timeout = new Promise(resolve => setTimeout(() => resolve(late), LOAD_TIMEOUT));

  return (await Promise.race([loading, timeout])) !== late;
}

/** Pas de réponse, ou un serveur en panne : un nouvel essai peut réussir. 0 quand la requête n'a pas abouti */
export function isUnreachable(status: number) {
  return status === 0 || status >= 500;
}
