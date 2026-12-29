/** Copie de la liste où l'élément a échangé sa place avec son voisin */
export function moveItem<T>(items: T[], index: number, step: -1 | 1): T[] {
  const moved = [...items];

  moved.splice(index + step, 0, ...moved.splice(index, 1));

  return moved;
}
