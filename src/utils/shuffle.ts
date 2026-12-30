/** Copie de la liste dans un ordre tiré au sort */
export function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];

  for (let last = shuffled.length - 1; last > 0; last--) {
    const picked = Math.floor(Math.random() * (last + 1));

    [shuffled[last], shuffled[picked]] = [shuffled[picked]!, shuffled[last]!];
  }

  return shuffled;
}
