const MIN_WHEEL = 12;
// Un seul geste de molette envoie des dizaines d'événements : les suivants sont ignorés pendant ce délai
const WHEEL_PAUSE = 700;

/**
 * Un geste de molette avance d'une étape : 1 vers le bas, -1 vers le haut. Là où isFree répond oui, la page
 * défile normalement.
 */
export function useWheelSteps(
  move: (step: 1 | -1) => void,
  isFree: (deltaY: number) => boolean = () => false
) {
  let lastWheel = 0;

  function handleWheel(event: WheelEvent) {
    const now = Date.now();

    // Avec Ctrl, la molette zoome
    if (!event.ctrlKey && isFree(event.deltaY)) {
      // Arrivé au bout, il faudra un nouveau geste pour changer d'étape
      lastWheel = now;
    } else if (!event.ctrlKey) {
      event.preventDefault();

      if (Math.abs(event.deltaY) >= MIN_WHEEL && now - lastWheel >= WHEEL_PAUSE) {
        lastWheel = now;
        move(event.deltaY > 0 ? 1 : -1);
      }
    }
  }

  return { handleWheel };
}
