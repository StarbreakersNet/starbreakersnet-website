/** Nombre de tuiles par ligne. La première ligne est le menu de l'accueil, les suivantes sont dans le tiroir */
export const DOCK_SIZE = 5;

export const ARROW_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: DOCK_SIZE,
  ArrowUp: -DOCK_SIZE,
};
