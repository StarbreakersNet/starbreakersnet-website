import type {
  LogoMotion,
  MotionKey,
  MotionPoint,
  MotionTracks,
  RingMotion,
} from "@/types/LogoMotion";
import { joinTracks, moveTracks, sampleKeys } from "@/utils/logoMotion";

/** Un tour d'anneau quand on attend, et un tour quand le logo reste affiché */
export const FAST_TURN = 1.3;
export const SLOW_TURN = 16;

// La grande étoile

export function starArrives(start = 0, pace = 1) {
  return moveTracks(
    {
      scale: [
        [0, [0.02, 0]],
        [0.2, [0.05, 1.08], "out"],
        [0.32, [0.05, 1.08]],
        [0.6, [1.12, 0.92], "out"],
        [0.85, [0.97, 1.03], "sine"],
        [1.1, 1, "sine"],
      ],
      opacity: [
        [0, 0],
        [0.22, 1, "sine"],
      ],
    },
    start,
    pace
  );
}

/** Elle s'étire vers les petites étoiles quand elles passent devant ses pointes */
export function starWaits(turn = SLOW_TURN, strength = 0.03): MotionTracks {
  return {
    scale: sampleKeys<MotionPoint>(turn, 32, progress => {
      const stretch = strength * Math.cos(4 * Math.PI * (progress - 1 / 12));

      return [1 + stretch, 1 - stretch];
    }),
  };
}

export function starBeats(start = 0, pace = 1, strength = 1) {
  return moveTracks(
    {
      scale: [
        [0, 1],
        [0.18, 1 - 0.14 * strength, "sine"],
        [0.42, 1 + 0.09 * strength, "out"],
        [0.7, 1, "sine"],
      ],
    },
    start,
    pace
  );
}

export function starLeaves(start = 0, pace = 1) {
  return moveTracks(
    {
      scale: [
        [0, 1],
        [0.15, [1.08, 0.94], "sine"],
        [0.45, [0.05, 1.08], "in"],
        [0.72, [0.02, 0.5], "in"],
      ],
      opacity: [
        [0.42, 1],
        [0.7, 0, "sine"],
      ],
    },
    start,
    pace
  );
}

export function starPivots(start = 0): MotionTracks {
  return moveTracks(
    {
      scale: [
        [0, 1],
        [0.225, [0, 1], "sineIn"],
        [0.45, [-1, 1], "sineOut"],
        [0.675, [0, 1], "sineIn"],
        [0.9, 1, "sineOut"],
      ],
    },
    start
  );
}

// L'étoile arrière

export function raysArrive(start = 0, pace = 1) {
  return moveTracks(
    {
      scale: [
        [0, 0],
        [0.75, 1.08, "out"],
        [1, 1, "sine"],
      ],
      rotate: [
        [0, -180],
        [1, 0, "out"],
      ],
    },
    start,
    pace
  );
}

/** Quatre marées par tour lent. Elle ne tourne pas et ne disparaît jamais, au contraire de son départ */
export function raysWait(): MotionTracks {
  return {
    scale: sampleKeys(
      SLOW_TURN,
      64,
      progress => 1 - 0.17 * Math.cos(8 * Math.PI * progress - (2 * Math.PI) / 3)
    ),
  };
}

export function raysBeat(start = 0, pace = 1) {
  return moveTracks(
    {
      scale: [
        [0, 1],
        [0.18, 0.7, "sine"],
        [0.45, 1.3, "out"],
        [0.85, 1, "sine"],
      ],
    },
    start,
    pace
  );
}

export function raysLeave(start = 0, pace = 1) {
  return moveTracks(
    {
      scale: [
        [0, 1],
        [0.45, 0, "in"],
      ],
      rotate: [
        [0, 0],
        [0.45, 180, "in"],
      ],
    },
    start,
    pace
  );
}

// Les petites étoiles

export function sparkArrives(start = 0, pace = 1) {
  return moveTracks(
    {
      scale: [
        [0, 0],
        [0.35, 1.35, "out"],
        [0.6, 1, "sine"],
      ],
      opacity: [
        [0, 0],
        [0.6, 1, "sine"],
      ],
    },
    start,
    pace
  );
}

export function sparkShines(start = 0, pace = 1) {
  return moveTracks(
    {
      scale: [
        [0, 1],
        [0.16, 1.7, "sine"],
        [0.42, 1, "sine"],
      ],
    },
    start,
    pace
  );
}

/** Un éclat part du centre vers `target` */
export function sparkBursts(target: MotionPoint, start = 0) {
  return moveTracks(
    {
      move: [
        [0, [0, 0]],
        [0.9, target, "out"],
      ],
      scale: [
        [0, 0],
        [0.315, 1, "out"],
        [0.9, 0, "sine"],
      ],
    },
    start
  );
}

export function sparkLeaves(start = 0, pace = 1) {
  return moveTracks(
    {
      scale: [
        [0, 1],
        [0.25, 0, "in"],
      ],
      opacity: [
        [0, 1],
        [0.25, 0, "sine"],
      ],
    },
    start,
    pace
  );
}

// L'anneau, avec ses deux petites étoiles

export function ringArrives(start = 0, pace = 1): RingMotion {
  return {
    chase: [
      [start, -180],
      [start + 1.2 * pace, 0, "draw"],
    ],
    firstSpark: joinTracks(sparkArrives(start, pace), sparkShines(start + 1.12 * pace, pace)),
    secondSpark: joinTracks(sparkArrives(start, pace), sparkShines(start + 1.26 * pace, pace)),
  };
}

export function ringTurns(): RingMotion {
  return {
    ring: {
      rotate: [
        [0, 0],
        [FAST_TURN, 360],
      ],
    },
  };
}

/** Les petites étoiles brillent deux fois par tour, l'une après l'autre */
export function ringWaits(): RingMotion {
  return {
    ring: {
      rotate: [
        [0, 0],
        [SLOW_TURN, 360],
      ],
    },
    firstSpark: joinTracks(sparkShines(3, 2), sparkShines(11, 2)),
    secondSpark: joinTracks(sparkShines(3.28, 2), sparkShines(11.28, 2)),
  };
}

export function ringBeats(start = 0, pace = 1, strength = 1): RingMotion {
  return {
    ring: moveTracks(
      {
        scale: [
          [0, 1],
          [0.22, 1 + 0.07 * strength, "out"],
          [0.6, 1, "sine"],
        ],
      },
      start,
      pace
    ),
  };
}

export function ringLeaves(start = 0, pace = 1): RingMotion {
  const spark = sparkLeaves(start + 0.78 * pace, pace);

  return {
    chase: [
      [start, 0],
      [start + 0.9 * pace, 180, "inOut"],
    ],
    firstSpark: spark,
    secondSpark: spark,
  };
}

/** Ce que l'anneau entoure vient de changer. Il part de l'angle `from`, s'il tournait déjà */
export function ringHalfTurns(start = 0, from = 0): RingMotion {
  return {
    ring: {
      rotate: [
        [start, from],
        [start + 1.3, from ? 360 : 180, "ring"],
      ],
    },
  };
}

/** Il tournait, et finit son demi-tour en ralentissant */
export function ringStops(from: number): RingMotion {
  return {
    ring: {
      rotate: [
        [0, from],
        [0.5, 180, "out"],
      ],
    },
  };
}

/** Il fait non de la tête. Au ralenti, il salue */
export function ringRefuses(start = 0, pace = 1): RingMotion {
  return {
    ring: moveTracks(
      {
        rotate: [
          [0, 0],
          [0.14, -16, "sine"],
          [0.34, 13, "sine"],
          [0.54, -8, "sine"],
          [0.74, 4, "sine"],
          [0.95, 0, "sine"],
        ],
      },
      start,
      pace
    ),
  };
}

/** Un envoi type, pour les exemples : l'avancée s'arrête deux fois en chemin */
export const UPLOAD_STEPS: MotionKey[] = [
  [0, -180],
  [0.8, -125, "glide"],
  [1.1, -125],
  [1.9, -60, "glide"],
  [2.3, -48],
  [3, 0, "glide"],
];

/** L'anneau montre une avancée, dont `keys` donne les angles */
export function ringMeasures(keys: MotionKey[]): RingMotion {
  return { chase: keys, firstSpark: sparkArrives(), secondSpark: sparkArrives() };
}

// Ce qui se pose au centre : une icône, un chiffre

export function iconArrives(start = 0) {
  return moveTracks(
    {
      scale: [
        [0, 0.4],
        [0.4, 1, "back"],
      ],
      opacity: [
        [0, 0],
        [0.1, 1],
      ],
    },
    start
  );
}

export function iconLeaves(start = 0) {
  return moveTracks(
    {
      scale: [
        [0, 1],
        [0.25, 0.4, "in"],
      ],
      opacity: [
        [0.13, 1],
        [0.25, 0],
      ],
    },
    start
  );
}

// Ce qui se pose autour : une carte, un bouton, un message

export function cardArrives(from: MotionPoint, start = 0) {
  return moveTracks(
    {
      move: [
        [0, from],
        [0.7, [0, 0], "ring"],
      ],
      opacity: [
        [0, 0],
        [0.3, 1],
      ],
    },
    start
  );
}

export function cardBeats(start = 0) {
  return starBeats(start, 1, 0.5);
}

export function cardLeaves(to: MotionPoint, start = 0) {
  return moveTracks(
    {
      move: [
        [0, [0, 0]],
        [0.5, to, "in"],
      ],
      opacity: [
        [0.25, 1],
        [0.5, 0],
      ],
    },
    start
  );
}

// Le nom et les titres, qui sortent de derrière l'étoile

export function titleArrives(from: MotionPoint, start = 0): MotionTracks {
  return {
    move: [
      [start, from],
      [start + 0.85, [0, 0], "glide"],
    ],
  };
}

export function titleLeaves(to: MotionPoint, start = 0): MotionTracks {
  return {
    move: [
      [start, [0, 0]],
      [start + 0.5, to, "in"],
    ],
  };
}

// Le logo entier additionne les gestes de ses morceaux

export function logoArrives(start = 0, pace = 1): LogoMotion {
  return {
    ...ringArrives(start, pace),
    star: starArrives(start + 0.2 * pace, pace),
    rays: raysArrive(start + 0.5 * pace, 0.9 * pace),
  };
}

export function logoWaits(): LogoMotion {
  return { ...ringWaits(), star: starWaits(), rays: raysWait() };
}

export function logoBeats(start = 0): LogoMotion {
  return { ...ringBeats(start + 0.15), star: starBeats(start), rays: raysBeat(start) };
}

export function logoLeaves(start = 0, pace = 1): LogoMotion {
  return {
    ...ringLeaves(start + 0.1 * pace, pace),
    star: starLeaves(start + 0.6 * pace, pace),
    rays: raysLeave(start, pace),
  };
}

interface OpeningOptions {
  /** Angle de l'anneau au départ, s'il tournait déjà */
  from?: number;
  /** Hauteur du trait à la fin, par rapport à celle de l'étoile */
  reach?: number;
}

/** L'instant où le trait fend l'écran, et le temps que les deux moitiés mettent à s'écarter */
export const OPENING_START = 0.92;
export const OPENING_DURATION = 0.58;

/** Le logo s'en va, mais le trait de l'étoile grandit au lieu de s'éteindre */
export function logoOpens(start = 0, { from = 0, reach = 2.4 }: OpeningOptions = {}): LogoMotion {
  return {
    ...ringLeaves(start, 0.7),
    ring: { rotate: [[start, from]] },
    rays: raysLeave(start, 0.7),
    star: {
      scale: [
        ...(starLeaves(start + 0.15).scale?.slice(0, 3) ?? []),
        [start + 0.9, [0.02, reach], "inOut"],
      ],
      opacity: [
        [start + 0.9, 1],
        [start + 1, 0],
      ],
    },
  };
}

/** L'icône du serveur Discord : elle ralentit quand le logo est complet, sans jamais s'arrêter */
export function logoChases(turn = 3): LogoMotion {
  function getAngle(progress: number) {
    return 360 * progress - (0.72 * 180 * Math.sin(2 * Math.PI * progress)) / Math.PI;
  }

  function getSpeed(progress: number) {
    return Math.sin(Math.PI * progress) ** 2;
  }

  const spark: MotionTracks = {
    scale: sampleKeys(turn, 48, progress => 1 + 0.7 * getSpeed(progress)),
  };

  return {
    // L'anneau effacé, à 180, et l'anneau à tracer, à -180, se ressemblent : le saut ne se voit pas
    chase: [
      ...sampleKeys(turn / 2, 24, progress => getAngle(progress / 2)),
      ...sampleKeys(turn / 2, 24, progress => getAngle(0.5 + progress / 2) - 360).map(
        ([time, angle]): MotionKey => [turn / 2 + time, angle]
      ),
    ],
    firstSpark: spark,
    secondSpark: spark,
    star: {
      scale: sampleKeys(turn, 48, progress => 1 - 0.11 * Math.sin(2 * Math.PI * (progress - 0.12))),
    },
    rays: {
      scale: sampleKeys(turn, 48, progress => 1.1 - 0.85 * getSpeed(progress)),
      rotate: sampleKeys(turn, 48, progress => getAngle(progress) / 4),
    },
  };
}
