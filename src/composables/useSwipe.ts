export type SwipeDirection = "up" | "down" | "left" | "right";

const MIN_WHEEL = 12;
// Un seul geste de molette envoie des dizaines d'événements : les suivants sont ignorés pendant ce délai
const WHEEL_PAUSE = 700;
const MIN_TOUCH = 50;

/** Gestes de la page d'accueil : molette (haut et bas) et doigt (les quatre directions) */
export function useSwipe(handleSwipe: (direction: SwipeDirection) => void) {
  let lastWheel = 0;
  let start = { x: 0, y: 0 };

  function handleWheel(event: WheelEvent) {
    const now = Date.now();

    if (Math.abs(event.deltaY) >= MIN_WHEEL && now - lastWheel >= WHEEL_PAUSE) {
      lastWheel = now;
      // Faire défiler vers le bas revient à pousser la page vers le haut, comme avec le doigt
      handleSwipe(event.deltaY > 0 ? "up" : "down");
    }
  }

  function handleTouchStart(event: TouchEvent) {
    const touch = event.touches[0];

    if (touch) {
      start = { x: touch.clientX, y: touch.clientY };
    }
  }

  function handleTouchEnd(event: TouchEvent) {
    const touch = event.changedTouches[0];
    const x = (touch?.clientX ?? start.x) - start.x;
    const y = (touch?.clientY ?? start.y) - start.y;

    if (Math.abs(y) > MIN_TOUCH && Math.abs(y) > Math.abs(x)) {
      handleSwipe(y < 0 ? "up" : "down");
    } else if (Math.abs(x) > MIN_TOUCH) {
      handleSwipe(x < 0 ? "left" : "right");
    }
  }

  return { handleWheel, handleTouchStart, handleTouchEnd };
}
