const MIN_WHEEL = 12;
// Un geste envoie des dizaines d'événements, et l'élan du trackpad le prolonge plus d'une seconde. Seule une pause
// entre deux événements annonce le geste suivant
const GESTURE_PAUSE = 200;

/**
 * Un geste de molette avance d'une seule étape : 1 vers le bas, -1 vers le haut. S'il commence là où canScroll
 * répond oui, il fait défiler la page normalement, jusqu'à sa fin.
 */
export function useWheelSteps(
  move: (step: 1 | -1) => void,
  canScroll: (deltaY: number) => boolean
) {
  let lastWheel = 0;
  let isScrolling = false;
  let hasMoved = false;
  let distance = 0;

  function handleWheel(event: WheelEvent) {
    // Avec Ctrl, la molette zoome
    if (!event.ctrlKey) {
      if (event.timeStamp - lastWheel >= GESTURE_PAUSE) {
        isScrolling = canScroll(event.deltaY);
        hasMoved = false;
        distance = 0;
      }
      lastWheel = event.timeStamp;

      if (!isScrolling) {
        event.preventDefault();
        distance += event.deltaY;

        if (!hasMoved && Math.abs(distance) >= MIN_WHEEL) {
          hasMoved = true;
          move(distance > 0 ? 1 : -1);
        }
      }
    }
  }

  return { handleWheel };
}
