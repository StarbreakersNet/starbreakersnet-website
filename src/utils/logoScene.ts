import type { Component } from "vue";
import type {
  LogoMotion,
  MotionKey,
  MotionPoint,
  MotionTracks,
  RingMotion,
  RingSide,
  SceneColor,
  SceneGroup,
  SceneIcon,
  SceneNode,
  SceneStar,
} from "@/types/LogoMotion";
import { reverseKeys } from "@/utils/logoMotion";
import { sparkBursts } from "@/utils/logoGestures";

// Tout se mesure sur la grille du logo : 1024, avec le point 0,0 au centre
const STAR_SIZE = 1024;
const RAY_SIZE = 512;
const RING_SIZE = 755;
const SPARK_SIZE = 121.8;
const SPARK_POINTS: Record<RingSide, MotionPoint> = {
  1: [328.1, -189.4],
  2: [-325.1, 187.7],
};

export function drawGroup(
  children: SceneNode[],
  options: Omit<SceneGroup, "shape" | "children"> = {}
): SceneGroup {
  return { shape: "group", children, ...options };
}

export function drawStar(options: Partial<Omit<SceneStar, "shape">> = {}): SceneStar {
  return { shape: "star", size: STAR_SIZE, ...options };
}

export function drawIcon(
  icon: Component,
  options: Partial<Omit<SceneIcon, "shape" | "icon">> = {}
): SceneIcon {
  return { shape: "icon", icon, size: 330, ...options };
}

/** L'anneau en transparence, derrière celui qui se remplit */
export function drawGhostRing(): SceneNode {
  return { shape: "ring", opacity: 0.25 };
}

function drawTrail(side: RingSide, chase: MotionKey[]) {
  return drawGroup([{ shape: "trail", side, size: RING_SIZE, tracks: { rotate: chase } }], {
    mask: { shape: "half", side },
  });
}

/** Elle tourne avec l'anneau, et en sens inverse sur elle-même pour rester droite */
function drawSpark(side: RingSide, turn?: MotionKey[], tracks?: MotionTracks) {
  return drawStar({
    size: SPARK_SIZE,
    at: SPARK_POINTS[side],
    tracks: { ...tracks, rotate: reverseKeys(turn) },
  });
}

export function drawRing({ chase, ring, firstSpark, secondSpark }: RingMotion = {}) {
  // Deux rotations à annuler, chacune sur son groupe : leurs instants ne sont pas les mêmes
  function drawChasingSpark(side: RingSide, spark?: MotionTracks) {
    const point = SPARK_POINTS[side];
    const star = drawStar({
      size: SPARK_SIZE,
      tracks: { ...spark, rotate: reverseKeys(chase) },
    });

    return drawGroup([star], { at: point, tracks: { rotate: reverseKeys(ring?.rotate) } });
  }

  return chase
    ? drawGroup(
        [
          drawTrail(1, chase),
          drawTrail(2, chase),
          drawGroup([drawChasingSpark(1, firstSpark), drawChasingSpark(2, secondSpark)], {
            tracks: { rotate: chase },
          }),
        ],
        { tracks: ring }
      )
    : drawGroup(
        [
          { shape: "ring" },
          drawSpark(1, ring?.rotate, firstSpark),
          drawSpark(2, ring?.rotate, secondSpark),
        ],
        { tracks: ring }
      );
}

// En dessous de 0,3, le vide autour de l'étoile fermée en trait ne se verrait plus
function limitScale(value: number | MotionPoint): MotionPoint {
  const [width, height = width] = [value].flat() as [number, number?];

  return [Math.max(width, 0.3), Math.max(height, 0.3)];
}

function getCutoutTracks(star?: MotionTracks): MotionTracks {
  return {
    scale: star?.scale?.map(([time, value, easing]) => [time, limitScale(value), easing]),
  };
}

/** L'étoile arrière : deux étoiles en diagonale, dont seules les pointes dépassent */
export function drawRays(tracks?: MotionTracks) {
  return drawGroup(
    [drawStar({ size: RAY_SIZE, turn: 45 }), drawStar({ size: RAY_SIZE, turn: -45 })],
    { tracks }
  );
}

export function drawLogo(
  { star, rays, ...ring }: LogoMotion = {},
  options: Omit<SceneGroup, "shape" | "children" | "mask"> = {}
) {
  return drawGroup(
    [
      drawGroup([drawRays(rays), drawRing(ring)], {
        mask: { shape: "cutout", tracks: getCutoutTracks(star) },
      }),
      drawStar({ tracks: star }),
    ],
    options
  );
}

interface BurstOptions {
  count: number;
  /** Distance parcourue par les éclats */
  radius: number;
  size: number;
  start?: number;
  /** Direction du premier éclat, en radians. Vers le haut par défaut */
  angle?: number;
  /** Écrase la couronne, pour entourer un bouton */
  flatten?: number;
}

export function drawBurst({
  count,
  radius,
  size,
  start = 0,
  angle = -Math.PI / 2,
  flatten = 1,
}: BurstOptions): SceneNode[] {
  return Array.from({ length: count }, (_, index) => {
    const direction = angle + (index / count) * 2 * Math.PI;
    const target: MotionPoint = [
      Math.cos(direction) * radius,
      Math.sin(direction) * radius * flatten,
    ];

    return drawStar({ size, tracks: sparkBursts(target, start) });
  });
}

interface CometOptions {
  /** Centre et rayon du cercle suivi */
  at: MotionPoint;
  radius: number;
  /** Angles de départ et d'arrivée */
  from: number;
  to: number;
  start: number;
  duration: number;
  /** Taille de l'étoile, par rapport à celle de l'anneau */
  zoom?: number;
}

/** Une étoile filante : sa traînée naît et s'éteint avec elle */
export function drawComet({
  at,
  radius,
  from,
  to,
  start,
  duration,
  zoom = 1,
}: CometOptions): SceneNode {
  const ratio = radius / (RING_SIZE / 2);
  const rotate: MotionKey[] = [
    [start, from],
    [start + duration, to, "swing"],
  ];

  return drawGroup(
    [
      {
        shape: "trail",
        side: 1,
        size: RING_SIZE * ratio,
        tracks: {
          opacity: [
            [start, 0],
            [start + duration * 0.3, 1, "sine"],
            [start + duration * 0.6, 1],
            [start + duration * 0.93, 0, "sine"],
          ],
        },
      },
      drawStar({
        size: SPARK_SIZE * ratio * zoom,
        at: [SPARK_POINTS[1][0] * ratio, SPARK_POINTS[1][1] * ratio],
        tracks: {
          rotate: reverseKeys(rotate),
          scale: [
            [start, 0],
            [start + duration * 0.22, 1, "out"],
            [start + duration * 0.7, 1],
            [start + duration * 0.97, 0, "sine"],
          ],
        },
      }),
    ],
    { at, tracks: { rotate } }
  );
}

interface TextOptions {
  at?: MotionPoint;
  anchor?: "start" | "middle";
  color?: SceneColor;
  tracks?: MotionTracks;
}

/** `at` donne le milieu du texte en hauteur, pas sa ligne de base */
export function drawText(
  text: string,
  size: number,
  { at, anchor, color = "white", tracks }: TextOptions = {}
) {
  return drawGroup([{ shape: "text", text, size, anchor, at: [0, size * 0.35], color }], {
    at,
    tracks,
  });
}

interface PillOptions {
  width?: number;
  height?: number;
  at?: MotionPoint;
  tracks?: MotionTracks;
}

/** Un bouton ou une carte en pilule, avec son texte au centre */
export function drawPill(
  text: string,
  size: number,
  { width = size * 7, height = size * 2.4, at, tracks }: PillOptions = {}
) {
  return drawGroup(
    [
      { shape: "rect", width, height, radius: height / 2, color: "accent" },
      drawText(text, size, { color: "primary" }),
    ],
    { at, tracks }
  );
}

/** Un titre caché à gauche de `at` : placé contre l'étoile, il sort de derrière elle */
export function drawTitle(text: string, size: number, at: MotionPoint, tracks: MotionTracks) {
  return drawGroup([drawText(text, size, { anchor: "start", tracks })], {
    at,
    mask: { shape: "rect", x: 0, y: -size * 1.5, width: size * 8, height: size * 3 },
  });
}

/** L'étoile arrière, et la grande en transparence pour situer ce qui dépasse */
export function drawRaysBehindStar(tracks: MotionTracks) {
  return drawGroup([
    drawGroup([drawRays(tracks)], { mask: { shape: "cutout" } }),
    drawStar({ opacity: 0.3 }),
  ]);
}

/** Les deux petites étoiles, agrandies sur un anneau en transparence */
export function drawSparks(first: MotionTracks, second = first) {
  return drawGroup([
    drawGhostRing(),
    drawStar({ size: 240, at: SPARK_POINTS[1], tracks: first }),
    drawStar({ size: 240, at: SPARK_POINTS[2], tracks: second }),
  ]);
}

export function drawTitleBesideStar(tracks: MotionTracks) {
  return drawGroup([
    drawTitle("Chapitre deux", 120, [-310, 0], tracks),
    drawStar({ size: 300, at: [-420, 0] }),
  ]);
}
