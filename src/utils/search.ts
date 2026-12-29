/** Vrai si le texte contient la recherche, sans tenir compte des accents ni des majuscules */
export function matchesSearch(text: string, search: string) {
  return simplify(text).includes(simplify(search).trim());
}

function simplify(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
