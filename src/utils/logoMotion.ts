import { MOTION_EASINGS } from "@/models/MotionEasing";
import type { LogoAnimation, MotionKey, MotionTracks } from "@/types/LogoMotion";

type Property = "opacity" | "rotate" | "scale" | "translate";

function moveKeys<T>(keys: MotionKey<T>[] | undefined, start: number, pace: number) {
  return keys?.map(([time, value, easing]): MotionKey<T> => [start + time * pace, value, easing]);
}

/** Le même geste, à partir de `start` ; un `pace` de 0,5 le joue deux fois plus vite */
export function moveTracks(tracks: MotionTracks, start: number, pace = 1): MotionTracks {
  return {
    move: moveKeys(tracks.move, start, pace),
    rotate: moveKeys(tracks.rotate, start, pace),
    scale: moveKeys(tracks.scale, start, pace),
    opacity: moveKeys(tracks.opacity, start, pace),
  };
}

function joinKeys<T>(parts: (MotionKey<T>[] | undefined)[]) {
  return parts.reduce<MotionKey<T>[] | undefined>((keys, next) => {
    const last = keys?.[keys.length - 1];
    const first = next?.[0];

    // La valeur attend le geste suivant, puis passe d'un coup à celle dont il part
    return keys && last && next && first ? [...keys, [first[0], last[1]], ...next] : (keys ?? next);
  }, undefined);
}

/** Des gestes l'un après l'autre sur le même morceau */
export function joinTracks(...tracks: MotionTracks[]): MotionTracks {
  return {
    move: joinKeys(tracks.map(({ move }) => move)),
    rotate: joinKeys(tracks.map(({ rotate }) => rotate)),
    scale: joinKeys(tracks.map(({ scale }) => scale)),
    opacity: joinKeys(tracks.map(({ opacity }) => opacity)),
  };
}

/** Une courbe donnée par une formule, dont `progress` va de 0 à 1 */
export function sampleKeys<T>(duration: number, steps: number, getValue: (progress: number) => T) {
  return Array.from(
    { length: steps + 1 },
    (_, step): MotionKey<T> => [(step * duration) / steps, getValue(step / steps)]
  );
}

export function reverseKeys(keys?: MotionKey[]) {
  return keys?.map(([time, value, easing]): MotionKey => [time, -value, easing]);
}

/** Durée d'un passage de l'animation, pauses comprises */
export function getCycle({ duration, lead = 0, hold = 0 }: LogoAnimation) {
  return lead + duration + hold;
}

function animateProperty<T>(
  element: Element,
  property: Property,
  keys: MotionKey<T>[] | undefined,
  animation: LogoAnimation,
  format: (value: T) => string
) {
  const cycle = getCycle(animation);
  const frames = (keys ?? []).map(([time, value], index) => ({
    // Arrondi, pour que deux gestes qui se suivent ne se croisent pas d'un milliardième
    offset: Math.min(Number((((animation.lead ?? 0) + time) / cycle).toFixed(6)), 1),
    // Le navigateur attend la courbe sur l'image de départ, pas sur celle d'arrivée
    easing: MOTION_EASINGS[keys?.[index + 1]?.[2] ?? "linear"],
    [property]: format(value),
  }));
  const first = frames[0];
  const last = frames[frames.length - 1];

  if (first && last) {
    element.animate(
      [{ ...first, offset: 0, easing: "linear" }, ...frames, { ...last, offset: 1 }],
      { duration: cycle * 1000, iterations: animation.once ? 1 : Infinity, fill: "both" }
    );
  }
}

/** Anime un élément du SVG. Il tourne et grandit autour du point 0,0 du dessin */
export function animateTracks(element: Element, tracks: MotionTracks, animation: LogoAnimation) {
  animateProperty(element, "translate", tracks.move, animation, ([x, y]) => `${x}px ${y}px`);
  animateProperty(element, "rotate", tracks.rotate, animation, value => `${value}deg`);
  animateProperty(element, "scale", tracks.scale, animation, value => [value].flat().join(" "));
  animateProperty(element, "opacity", tracks.opacity, animation, value => String(value));
}
