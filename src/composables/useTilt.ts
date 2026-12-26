import { onBeforeUnmount, type Ref } from "vue";

const STIFFNESS = 0.09;
// Sans rebond : retour au centre en une seconde
const SOFT_STIFFNESS = 0.015;
const STIFFNESS_RECOVERY = 0.02;
const DAMPING = 0.74;
const REST = 0.002;

function clamp(value: number) {
  return Math.max(-1, Math.min(1, value));
}

/**
 * Suit la souris au-dessus d'un élément, avec un ressort amorti : l'élément reçoit --tilt-x et --tilt-y
 * (ou un autre nom), de -1 à 1, à lire dans ses styles.
 */
export function useTilt(target: Readonly<Ref<HTMLElement | null>>, name = "tilt") {
  const position = { x: 0, y: 0 };
  const speed = { x: 0, y: 0 };
  let goal = { x: 0, y: 0 };
  let stiffness = STIFFNESS;
  let isFollowing = false;
  let frame = 0;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function advance(axis: "x" | "y") {
    speed[axis] = (speed[axis] + (goal[axis] - position[axis]) * stiffness) * DAMPING;
    position[axis] += speed[axis];
    target.value?.style.setProperty(`--${name}-${axis}`, position[axis].toFixed(4));

    return Math.abs(goal[axis] - position[axis]) + Math.abs(speed[axis]);
  }

  function step() {
    if (isFollowing) {
      stiffness += (STIFFNESS - stiffness) * STIFFNESS_RECOVERY;
    }

    const remaining = advance("x") + advance("y");

    frame = remaining > REST ? requestAnimationFrame(step) : 0;
  }

  function moveTo(x: number, y: number) {
    goal = { x, y };
    frame ||= requestAnimationFrame(step);
  }

  function tilt(event: PointerEvent) {
    const box = target.value?.getBoundingClientRect();

    if (box && event.pointerType === "mouse" && !reducedMotion.matches) {
      isFollowing = true;
      moveTo(
        clamp(((event.clientX - box.left) / box.width - 0.5) * 2),
        clamp(((event.clientY - box.top) / box.height - 0.5) * 2)
      );
    }
  }

  function release() {
    moveTo(0, 0);
  }

  /** Retour au centre en douceur. La souris est ensuite resuivie de plus en plus près, sans à-coup. */
  function releaseSoftly() {
    isFollowing = false;
    stiffness = SOFT_STIFFNESS;
    moveTo(0, 0);
  }

  onBeforeUnmount(() => cancelAnimationFrame(frame));

  return { tilt, release, releaseSoftly };
}
