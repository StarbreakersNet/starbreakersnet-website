/** Nombre de tuiles par ligne, dans le menu de l'accueil comme dans le tiroir */
export const DOCK_SIZE = 5;

const ARROW_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: DOCK_SIZE,
  ArrowUp: -DOCK_SIZE,
};

/**
 * Flèches du clavier d'une tuile à l'autre, comme sur une télécommande. Haut et bas passent aussi du menu
 * au tiroir, dont la première ligne reprend les mêmes apps.
 */
export function moveBetweenTiles(event: KeyboardEvent, home: HTMLElement) {
  const tiles = [...home.querySelectorAll<HTMLElement>("nav .app-tile")];
  const current = tiles.indexOf(event.target as HTMLElement);
  const step = ARROW_STEPS[event.key];

  if (current >= 0 && step) {
    event.preventDefault();

    const next = tiles[current + step];
    const isSameNav = next?.closest("nav") === tiles[current]?.closest("nav");

    if (isSameNav || Math.abs(step) === DOCK_SIZE) {
      // D'un nav à l'autre, c'est la page qui défile jusqu'à son arrêt, en douceur
      next?.focus({ preventScroll: !isSameNav });
    }
  }
}
