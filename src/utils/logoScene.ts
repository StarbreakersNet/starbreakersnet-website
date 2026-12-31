import type { Component } from "vue";
import { RING_RADIUS, SPARK_POINTS, SPARK_SIZE, STAR_SIZE } from "@/models/LogoShape";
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

const RAY_SIZE = 512;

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

function toPoint(value: number | MotionPoint): MotionPoint {
  const [width, height = width] = [value].flat() as [number, number?];

  return [width, height];
}

// En dessous de 1, le vide ne cacherait plus la jonction des deux lignes
function getSparkCutoutScale(value: number | MotionPoint) {
  return toPoint(value).map(size => 1 + Math.max(size - 1, 0) / 2) as MotionPoint;
}

function cutSpark(side: RingSide, node: SceneNode, motion: RingMotion) {
  const spark = side === 1 ? motion.firstSpark : motion.secondSpark;

  return drawGroup([node], {
    mask: {
      shape: "cutout",
      around: "spark",
      at: SPARK_POINTS[side],
      tracks: {
        rotate: reverseKeys(motion.chase),
        scale: spark?.scale?.map(([time, value, easing]) => [
          time,
          getSparkCutoutScale(value),
          easing,
        ]),
      },
      ringRotate: reverseKeys(motion.ring?.rotate),
    },
  });
}

function cutSparks(node: SceneNode, motion: RingMotion = {}) {
  return cutSpark(1, cutSpark(2, node, motion), motion);
}

export function drawEmptyRing(options: Omit<SceneGroup, "shape" | "children" | "mask"> = {}) {
  return drawGroup([cutSparks({ shape: "ring" })], options);
}

export function drawGhostRing() {
  return drawEmptyRing({ opacity: 0.25 });
}

function drawTrail(side: RingSide, motion: RingMotion) {
  const line = cutSparks({ shape: "trail", side }, motion);

  return drawGroup([drawGroup([line], { tracks: { rotate: motion.chase } })], {
    mask: { shape: "half", side },
  });
}

/** Tourne en sens inverse de l'anneau, pour rester droite */
function drawSpark(side: RingSide, turn?: MotionKey[], tracks?: MotionTracks) {
  return drawStar({
    size: SPARK_SIZE,
    at: SPARK_POINTS[side],
    tracks: { ...tracks, rotate: reverseKeys(turn) },
  });
}

export function drawRing(motion: RingMotion = {}) {
  const { chase, ring, firstSpark, secondSpark } = motion;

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
          drawTrail(1, motion),
          drawTrail(2, motion),
          drawGroup([drawChasingSpark(1, firstSpark), drawChasingSpark(2, secondSpark)], {
            tracks: { rotate: chase },
          }),
        ],
        { tracks: ring }
      )
    : drawGroup(
        [
          cutSparks({ shape: "ring" }, motion),
          drawSpark(1, ring?.rotate, firstSpark),
          drawSpark(2, ring?.rotate, secondSpark),
        ],
        { tracks: ring }
      );
}

// En dessous de 0,3, le vide autour de l'étoile fermée en trait ne se verrait plus
function limitScale(value: number | MotionPoint) {
  return toPoint(value).map(size => Math.max(size, 0.3)) as MotionPoint;
}

function getCutoutTracks(star?: MotionTracks): MotionTracks {
  return {
    scale: star?.scale?.map(([time, value, easing]) => [time, limitScale(value), easing]),
  };
}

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
        mask: { shape: "cutout", around: "star", tracks: getCutoutTracks(star) },
      }),
      drawStar({ tracks: star }),
    ],
    options
  );
}

interface BurstOptions {
  count: number;
  radius: number;
  size: number;
  start?: number;
  /** En radians */
  angle?: number;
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
  at: MotionPoint;
  radius: number;
  /** En degrés */
  from: number;
  to: number;
  start: number;
  duration: number;
  /** Taille de l'étoile, par rapport à celle de l'anneau */
  zoom?: number;
}

export function drawComet({
  at,
  radius,
  from,
  to,
  start,
  duration,
  zoom = 1,
}: CometOptions): SceneNode {
  const rotate: MotionKey[] = [
    [start, from],
    [start + duration, to, "swing"],
  ];

  return drawGroup(
    [
      cutSpark(
        1,
        {
          shape: "trail",
          side: 1,
          tracks: {
            opacity: [
              [start, 0],
              [start + duration * 0.3, 1, "sine"],
              [start + duration * 0.6, 1],
              [start + duration * 0.93, 0, "sine"],
            ],
          },
        },
        { ring: { rotate } }
      ),
      drawStar({
        size: SPARK_SIZE * zoom,
        at: SPARK_POINTS[1],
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
    { at, scale: radius / RING_RADIUS, tracks: { rotate } }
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

export function drawRaysBehindStar(tracks: MotionTracks) {
  return drawGroup([
    drawGroup([drawRays(tracks)], {
      mask: { shape: "cutout", around: "star" },
    }),
    drawStar({ opacity: 0.3 }),
  ]);
}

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
