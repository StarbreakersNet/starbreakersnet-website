import {
  IconCamera,
  IconCheck,
  IconDeviceGamepad2,
  IconDownload,
  IconHeart,
  IconHeartFilled,
  IconShield,
  IconTrophy,
  IconUser,
} from "@tabler/icons-vue";
import type { Component } from "vue";
import type {
  LogoMotion,
  MotionKey,
  MotionPoint,
  MotionTracks,
  SceneColor,
  SceneNode,
} from "@/types/LogoMotion";
import {
  cardArrives,
  cardBeats,
  cardLeaves,
  FAST_TURN,
  iconArrives,
  iconLeaves,
  logoArrives,
  logoOpens,
  logoWaits,
  OPENING_DURATION,
  OPENING_START,
  ringArrives,
  ringBeats,
  ringHalfTurns,
  ringMeasures,
  ringRefuses,
  ringTurns,
  ringWaits,
  sparkArrives,
  sparkLeaves,
  sparkShines,
  starArrives,
  starBeats,
  starLeaves,
  starPivots,
  starWaits,
  titleArrives,
  titleLeaves,
  UPLOAD_STEPS,
} from "@/utils/logoGestures";
import { joinTracks, moveTracks, reverseKeys } from "@/utils/logoMotion";
import {
  drawBurst,
  drawComet,
  drawGhostRing,
  drawGroup,
  drawIcon,
  drawLogo,
  drawPill,
  drawRing,
  drawStar,
  drawText,
  drawTitle,
} from "@/utils/logoScene";

// Les scènes à plusieurs acteurs. Un écran mesure 1920 par 1080, avec le point 0,0 au centre
const WIDTH = 1920;
const HEIGHT = 1080;

function drawBackdrop(color: SceneColor): SceneNode {
  return { shape: "rect", width: WIDTH, height: HEIGHT, color };
}

/** Une photo de profil */
function drawAvatar(size = 600, icon: Component = IconUser) {
  return drawGroup([
    { shape: "circle", size, color: "deep" },
    drawIcon(icon, { size: size * 0.55 }),
  ]);
}

/** Le jeu ou la caméra, derrière l'habillage d'un stream */
function drawFootage(color: "game" | "camera", options: { scale?: number; opacity?: number } = {}) {
  return drawGroup(
    [
      drawBackdrop(color),
      drawIcon(color === "game" ? IconDeviceGamepad2 : IconCamera, { size: 560, opacity: 0.35 }),
    ],
    options
  );
}

function drawHome() {
  return drawGroup([
    drawBackdrop("primary"),
    drawLogo({}, { at: [420, -60], scale: 0.72 }),
    drawText("Starbreakers", 132, { at: [-830, -110], anchor: "start" }),
    drawPill("Rejoindre", 46, { at: [-669, 60] }),
    ...[-410, -240, -70, 100, 270].map(
      (x): SceneNode => ({
        shape: "rect",
        width: 140,
        height: 110,
        radius: 30,
        color: "deep",
        at: [x, 415],
      })
    ),
  ]);
}

function drawShutter(direction: -1 | 1, opening: number) {
  return drawGroup(
    [
      { shape: "rect", width: 974, height: HEIGHT, color: "primary", at: [direction * 485, 0] },
      {
        shape: "rect",
        width: 10,
        height: HEIGHT,
        color: "accent",
        at: [direction * 5, 0],
        tracks: {
          opacity: [
            [opening - 0.04, 0],
            [opening, 1],
            [opening + 0.33, 1],
            [opening + OPENING_DURATION, 0],
          ],
        },
      },
    ],
    {
      tracks: {
        move: [
          [opening, [0, 0]],
          [opening + OPENING_DURATION, [direction * 980, 0], "inOut"],
        ],
      },
    }
  );
}

function getOpeningMotion(start: number): LogoMotion {
  const arrival = logoArrives(0, 0.6);
  const opening = logoOpens(start);

  return {
    chase: [...(arrival.chase ?? []), ...(opening.chase ?? [])],
    firstSpark: joinTracks(arrival.firstSpark ?? {}, opening.firstSpark ?? {}),
    secondSpark: joinTracks(arrival.secondSpark ?? {}, opening.secondSpark ?? {}),
    rays: joinTracks(arrival.rays ?? {}, opening.rays ?? {}),
    star: joinTracks(arrival.star ?? {}, opening.star ?? {}),
  };
}

export function drawOpening() {
  const start = 1.15;
  const opening = start + OPENING_START;

  return drawGroup([
    drawGroup([drawHome()], {
      tracks: {
        scale: [
          [opening, 1.1],
          [opening + OPENING_DURATION, 1, "out"],
        ],
      },
    }),
    drawShutter(-1, opening),
    drawShutter(1, opening),
    drawLogo(getOpeningMotion(start), { scale: 0.5 }),
  ]);
}

export function drawNotFound() {
  return drawGroup([
    drawBackdrop("deep"),
    drawComet({
      at: [-960, 540],
      radius: 330,
      from: -75,
      to: 38,
      start: 1.5,
      duration: 2,
      zoom: 1.3,
    }),
    drawComet({
      at: [960, -540],
      radius: 460,
      from: 100,
      to: 235,
      start: 9.5,
      duration: 2,
      zoom: 1.1,
    }),
    drawGroup([drawRing(ringWaits()), drawText("404", 230)], { at: [0, -90], scale: 0.8 }),
    drawText("Cette page n'existe pas ou a été déplacée.", 60, { at: [0, 390] }),
  ]);
}

/** Une étoile filante au coin de la page. Le coin est au point 0,0, en haut à gauche ou en bas à droite */
export function drawCornerComet(corner: "top" | "bottom") {
  return corner === "top"
    ? drawComet({ at: [0, 0], radius: 330, from: 60, to: 195, start: 1.5, duration: 2, zoom: 1.3 })
    : drawComet({ at: [0, 0], radius: 460, from: 190, to: 285, start: 9.5, duration: 2 });
}

/** Des éclats en ovale, autour d'un bouton ou d'un texte */
export function drawSuccessBurst() {
  return drawGroup(drawBurst({ count: 8, radius: 560, size: 130, angle: 0, flatten: 0.45 }));
}

export function drawTwinkle() {
  return drawGroup([
    drawStar({ size: 560, at: [-90, 70], tracks: starWaits(8, 0.05) }),
    drawStar({
      size: 150,
      at: [250, -230],
      tracks: joinTracks(sparkShines(0.8, 3), sparkShines(4.8, 3)),
    }),
    drawStar({
      size: 95,
      at: [290, 250],
      tracks: joinTracks(sparkShines(2.6, 3), sparkShines(6.4, 3)),
    }),
  ]);
}

export function drawMeteors() {
  return drawGroup([
    drawComet({
      at: [-330, 760],
      radius: 1000,
      from: -125,
      to: 8,
      start: 0.2,
      duration: 2.3,
      zoom: 0.8,
    }),
    drawComet({
      at: [330, 470],
      radius: 620,
      from: -130,
      to: 14,
      start: 1.5,
      duration: 1.9,
      zoom: 0.85,
    }),
    drawComet({
      at: [200, 1130],
      radius: 1320,
      from: -112,
      to: -6,
      start: 2.9,
      duration: 2.4,
      zoom: 0.65,
    }),
    drawComet({
      at: [-560, 330],
      radius: 520,
      from: -125,
      to: 20,
      start: 4.3,
      duration: 1.8,
      zoom: 0.9,
    }),
  ]);
}

const SKY_SIZES = [30, 44, 24, 60, 36];

/** Un nombre entre 0 et 1, au hasard mais toujours le même pour un même `seed` */
function getNoise(seed: number) {
  const value = Math.sin(seed) * 43758.5453;

  return value - Math.floor(value);
}

function drawSkyStar(index: number) {
  const column = (index % 6) + 0.15 + 0.7 * getNoise(index * 127.1 + 311.7);
  const row = Math.floor(index / 6) + 0.15 + 0.7 * getNoise(index * 127.1 + 623.4);
  const start = 0.1 + ((index * 0.38) % 1) * 2.2;

  return drawStar({
    size: SKY_SIZES[index % SKY_SIZES.length],
    at: [(column / 6 - 0.5) * 1840, (row / 4 - 0.5) * 1020],
    tracks: joinTracks(sparkShines(start, 4), sparkShines(start + 4, 4), sparkShines(start + 8, 4)),
  });
}

export function drawSky() {
  return drawGroup([
    ...Array.from({ length: 24 }, (_, index) => drawSkyStar(index)),
    drawComet({ at: [-330, 760], radius: 1000, from: -125, to: 8, start: 2, duration: 2.6 }),
    drawComet({
      at: [330, 470],
      radius: 620,
      from: -130,
      to: 14,
      start: 7.6,
      duration: 2.1,
      zoom: 1.05,
    }),
  ]);
}

interface DuoOptions {
  starSize?: number;
  sparkSize?: number;
  /** Position de la petite étoile du haut, l'autre est à l'opposé */
  sparkAt?: MotionPoint;
  color?: SceneColor;
  star?: MotionTracks;
  spark?: MotionTracks;
  turn?: MotionKey[];
}

/** Le chargement en petit : deux petites étoiles tournent autour de la grande */
export function drawDuo({
  starSize = 700,
  sparkSize = 200,
  sparkAt: [x, y] = [372, -215],
  color,
  star = starWaits(FAST_TURN, 0.08),
  spark,
  turn = ringTurns().ring?.rotate,
}: DuoOptions = {}) {
  const tracks = { ...spark, rotate: reverseKeys(turn) };

  return drawGroup([
    drawStar({ size: starSize, color, tracks: star }),
    drawGroup(
      [
        drawStar({ size: sparkSize, at: [x, y], color, tracks }),
        drawStar({ size: sparkSize, at: [-x, -y], color, tracks }),
      ],
      { tracks: { rotate: turn } }
    ),
  ]);
}

function drawButton(icon: SceneNode) {
  return drawGroup([
    drawBackdrop("deep"),
    drawGroup(
      [
        { shape: "rect", width: 760, height: 200, radius: 100, color: "accent" },
        drawText("Rejoindre", 88, { at: [-130, 0], anchor: "start", color: "primary" }),
        drawGroup([icon], { at: [-240, 0] }),
      ],
      { scale: 1.7 }
    ),
  ]);
}

export function drawLoadingButton() {
  return drawButton(drawDuo({ starSize: 96, sparkSize: 32, sparkAt: [57, -33], color: "primary" }));
}

export function drawHoveredButton() {
  return drawButton(drawStar({ size: 120, color: "primary", tracks: starPivots() }));
}

export function drawFileUpload() {
  return drawGroup([
    ...drawBurst({ count: 6, radius: 520, size: 110, start: 3.1, angle: Math.PI / 6 }),
    drawGroup([drawGhostRing(), drawRing(ringMeasures(UPLOAD_STEPS))], {
      tracks: ringBeats(3).ring,
    }),
    drawIcon(IconDownload, { tracks: iconLeaves(2.95) }),
    drawIcon(IconCheck, { tracks: iconArrives(3.2) }),
  ]);
}

export function drawImageUpload() {
  return drawGroup([
    drawGroup(
      [
        drawFootage("game", { scale: 0.62, opacity: 0.3 }),
        drawGroup([drawFootage("game", { scale: 0.62 })], {
          mask: {
            shape: "rect",
            x: -320,
            y: -320,
            width: 640,
            height: 640,
            tracks: {
              move: UPLOAD_STEPS.map(([time, angle, easing]) => [
                time,
                [0, (-angle / 180) * 640],
                easing,
              ]),
            },
          },
        }),
      ],
      { mask: { shape: "circle", size: 600 } }
    ),
    drawGroup([drawGhostRing(), drawRing(ringMeasures(UPLOAD_STEPS))], {
      tracks: ringBeats(3).ring,
    }),
    drawStar({ size: 250, at: [270, 270], tracks: sparkArrives(3.1) }),
  ]);
}

export function drawClickBurst() {
  return drawGroup([
    ...drawBurst({ count: 6, radius: 400, size: 190, start: 0.15 }),
    drawStar({ size: 420, tracks: starBeats() }),
  ]);
}

export function drawFavorite() {
  return drawGroup([
    ...drawBurst({ count: 6, radius: 500, size: 130, start: 0.26 }),
    drawGroup(
      [
        drawIcon(IconHeart, { size: 640, color: "accent" }),
        drawIcon(IconHeartFilled, {
          size: 640,
          color: "accent",
          tracks: {
            scale: [
              [0.05, 0],
              [0.42, 1, "out"],
            ],
          },
        }),
      ],
      { tracks: starBeats() }
    ),
  ]);
}

export function drawPullToRefresh() {
  const loadingStart = 0.98;
  const loadingEnd = loadingStart + 2 * FAST_TURN;
  const breath = starWaits(FAST_TURN, 0.08);

  return drawGroup([
    drawGroup(
      [
        drawDuo({
          star: joinTracks(
            starArrives(0.1, 0.8),
            moveTracks(breath, loadingStart),
            moveTracks(breath, loadingStart + FAST_TURN),
            starLeaves(loadingEnd + 0.02)
          ),
          spark: joinTracks(sparkArrives(0.9), sparkLeaves(loadingEnd - 0.28)),
          turn: [
            [loadingStart, 0],
            [loadingEnd, 720],
          ],
        }),
      ],
      { at: [0, -455], scale: 0.13 }
    ),
    drawGroup(
      [
        { shape: "rect", width: 860, height: 1300, radius: 60, color: "deep", at: [0, 110] },
        ...[-390, -200, -10].map(
          (y): SceneNode => ({
            shape: "rect",
            width: 700,
            height: 150,
            radius: 40,
            color: "primary",
            at: [0, y],
          })
        ),
      ],
      {
        tracks: {
          move: [
            [0, [0, 0]],
            [0.7, [0, 200], "sine"],
            [0.95, [0, 170], "ring"],
            [loadingEnd + 0.27, [0, 170]],
            [loadingEnd + 0.77, [0, 0], "glide"],
          ],
        },
      }
    ),
  ]);
}

export function drawLive() {
  return drawGroup([
    drawGroup([{ shape: "ring" }], {
      tracks: {
        scale: [
          [0, 1],
          [1.4, 1.32, "out"],
        ],
        opacity: [
          [0, 0],
          [0.05, 0.7],
          [1.4, 0],
        ],
      },
    }),
    drawRing(ringBeats()),
    drawIcon(IconUser),
  ]);
}

export function drawNotification() {
  const turn: MotionKey[] = [
    [0, -300],
    [1.2, 0, "ring"],
  ];

  return drawGroup([
    drawAvatar(),
    drawGroup(
      [
        drawStar({
          size: 260,
          at: [240, -240],
          tracks: { ...joinTracks(sparkArrives(), starBeats(1.05)), rotate: reverseKeys(turn) },
        }),
      ],
      { tracks: { rotate: turn } }
    ),
  ]);
}

export function drawCounter() {
  const [second, third] = [1.1, 2.1];

  function rollIn(start: number): MotionTracks {
    return {
      move: [
        [start, [0, 230]],
        [start + 0.4, [0, 0], "ring"],
      ],
    };
  }

  function rollOut(start: number): MotionTracks {
    return {
      move: [
        [start, [0, 0]],
        [start + 0.4, [0, -230], "ring"],
      ],
    };
  }

  return drawGroup([
    drawAvatar(),
    drawGroup(
      [
        { shape: "circle", size: 350, color: "primary" },
        { shape: "circle", size: 290, color: "accent" },
        drawGroup(
          [
            drawText("1", 210, { color: "primary", tracks: rollOut(second) }),
            drawText("2", 210, {
              color: "primary",
              tracks: joinTracks(rollIn(second), rollOut(third)),
            }),
            drawText("3", 210, { color: "primary", tracks: rollIn(third) }),
          ],
          { mask: { shape: "rect", x: -145, y: -115, width: 290, height: 230 } }
        ),
      ],
      {
        at: [230, -230],
        tracks: joinTracks(sparkArrives(), starBeats(second), starBeats(third)),
      }
    ),
  ]);
}

export function drawCountdown() {
  function drawDigit(text: string, start: number) {
    return drawText(text, 360, {
      tracks: joinTracks(iconArrives(start), iconLeaves(start + 0.74)),
    });
  }

  return drawGroup([
    ...drawBurst({ count: 8, radius: 540, size: 130, start: 3.25, angle: Math.PI / 8 }),
    drawGroup([drawGhostRing()], {
      tracks: {
        opacity: [
          [3, 1],
          [3.4, 0],
        ],
      },
    }),
    drawRing({
      chase: [
        [0, 0],
        [3, 180],
      ],
      firstSpark: sparkLeaves(2.75),
      secondSpark: sparkLeaves(2.75),
    }),
    drawDigit("3", 0),
    drawDigit("2", 1),
    drawDigit("1", 2),
    drawStar({ size: 760, tracks: starArrives(3) }),
  ]);
}

export function drawVictory() {
  return drawGroup([
    ...drawBurst({ count: 8, radius: 535, size: 140, start: 0.95, angle: Math.PI / 8 }),
    ...drawBurst({ count: 8, radius: 470, size: 90, start: 1.15, angle: 0 }),
    drawGroup([drawRing(ringArrives(0, 0.75))], { tracks: ringBeats(0.95, 1, 1.4).ring }),
    drawIcon(IconTrophy, { size: 350, tracks: joinTracks(iconArrives(0.45), starBeats(0.9)) }),
  ]);
}

export function drawMatch() {
  function drawTeam(name: string, x: number) {
    return drawGroup(
      [
        drawGroup([drawAvatar(560, IconShield), drawRing(ringArrives(0.3))], {
          at: [0, -90],
          scale: 0.85,
        }),
        drawText(name, 72, { at: [0, 345] }),
      ],
      { at: [x, 0], tracks: cardArrives([Math.sign(x) * 620, 0]) }
    );
  }

  return drawGroup([
    drawTeam("Les Rouges", -530),
    drawTeam("Les Bleus", 530),
    drawStar({ size: 400, at: [0, -90], tracks: starArrives(0.8) }),
  ]);
}

export function drawBravo() {
  return drawGroup([
    ...drawBurst({ count: 6, radius: 490, size: 170, start: 0.82, angle: 0 }),
    drawGroup(
      [
        drawStar({
          size: 760,
          tracks: {
            rotate: [
              [0.2, 0],
              [0.8, 180, "swing"],
            ],
          },
        }),
      ],
      {
        tracks: {
          move: [
            [0, [0, 0]],
            [0.2, [0, 70], "sine"],
            [0.48, [0, -145], "out"],
            [0.8, [0, 60], "in"],
            [1.05, [0, -20], "out"],
            [1.25, [0, 0], "sine"],
          ],
          scale: [
            [0, 1],
            [0.2, [1.14, 0.8], "sine"],
            [0.42, [0.88, 1.12], "out"],
            [0.72, [0.95, 1.06]],
            [0.84, [1.2, 0.76], "out"],
            [1.08, [0.96, 1.05], "sine"],
            [1.3, 1, "sine"],
          ],
        },
      }
    ),
  ]);
}

export function drawWelcomeSticker() {
  return drawGroup([
    drawGroup([drawLogo(ringHalfTurns(0.2), { scale: 0.8 })], {
      at: [0, -130],
      tracks: ringRefuses(0.2, 2).ring,
    }),
    drawPill("Bienvenue", 148, {
      width: 900,
      height: 230,
      at: [0, 385],
      tracks: cardBeats(0.5),
    }),
  ]);
}

export function drawVideoIntro() {
  const slide = 1.05;

  return drawGroup([
    drawTitle("Starbreakers", 145, [-215, 0], titleArrives([-960, 0], slide)),
    drawGroup([drawLogo(logoArrives(), { scale: 0.42 })], {
      at: [-430, 0],
      tracks: titleArrives([430, 0], slide),
    }),
  ]);
}

export function drawShortIntro() {
  return drawGroup([
    drawGroup(
      [
        drawText("Starbreakers", 140, {
          at: [0, 440],
          tracks: titleArrives([0, -260], 1.05),
        }),
      ],
      { mask: { shape: "rect", x: -480, y: 320, width: 960, height: 260 } }
    ),
    drawLogo(logoArrives(), { at: [0, -160], scale: 0.8 }),
  ]);
}

export function drawEndScreen() {
  function drawVideoSlot(x: number, start: number): SceneNode {
    return {
      shape: "rect",
      width: 640,
      height: 360,
      radius: 28,
      color: "deep",
      at: [x, -190],
      tracks: cardArrives([0, 60], start),
    };
  }

  return drawGroup([
    drawGroup([drawAvatar(560), drawRing(ringArrives())], { at: [0, -190], scale: 0.5 }),
    drawVideoSlot(-560, 0.35),
    drawVideoSlot(560, 0.5),
    drawText("Merci, à bientôt", 96, { at: [0, 300], tracks: cardArrives([0, 60], 0.8) }),
  ]);
}

export function drawVideoChapter() {
  return drawGroup([
    drawTitle(
      "Chapitre deux",
      140,
      [-345, 0],
      joinTracks(titleArrives([-960, 0], 0.6), titleLeaves([-960, 0], 2.9))
    ),
    drawStar({ size: 420, at: [-530, 0], tracks: joinTracks(starArrives(), starLeaves(3.2)) }),
  ]);
}

export function drawSubscribe() {
  const click = 1.6;
  const before: MotionTracks = {
    opacity: [
      [click, 1],
      [click + 0.1, 0],
    ],
  };
  const after: MotionTracks = {
    opacity: [
      [click, 0],
      [click + 0.1, 1],
    ],
  };

  function drawState(text: string, background: SceneColor, color: SceneColor, star: MotionTracks) {
    return drawGroup([
      { shape: "rect", width: 620, height: 170, radius: 85, color: background },
      drawStar({
        size: 104,
        at: [-220, 0],
        color: background === "accent" ? "primary" : "accent",
        tracks: star,
      }),
      drawText(text, 76, { at: [-140, 0], anchor: "start", color }),
    ]);
  }

  return drawGroup([
    drawFootage("camera"),
    drawGroup(
      [
        ...drawBurst({ count: 10, radius: 430, size: 90, start: click, angle: 0, flatten: 0.6 }),
        drawGroup(
          [
            drawGroup([drawState("S'abonner", "accent", "primary", {})], { tracks: before }),
            drawGroup([drawState("Abonné", "primary", "white", starPivots(click))], {
              tracks: after,
            }),
          ],
          { tracks: cardBeats(click - 0.2) }
        ),
      ],
      {
        at: [-520, 370],
        tracks: joinTracks(cardArrives([0, 320]), cardLeaves([0, 320], 3.5)),
      }
    ),
  ]);
}

function drawWaitingLogo(message: string) {
  return [
    drawLogo(logoWaits(), { at: [0, -130], scale: 0.55 }),
    drawText(message, 84, { at: [0, 300] }),
  ];
}

export function drawStreamStart() {
  return drawGroup(drawWaitingLogo("On arrive bientôt"));
}

export function drawStreamEnd() {
  return drawGroup([
    drawComet({
      at: [-960, -540],
      radius: 620,
      from: 60,
      to: 195,
      start: 1,
      duration: 2.2,
      zoom: 0.9,
    }),
    drawComet({ at: [960, 540], radius: 520, from: 190, to: 285, start: 4.6, duration: 2 }),
    drawComet({ at: [-960, 540], radius: 480, from: -70, to: 50, start: 8.8, duration: 2 }),
    drawComet({
      at: [960, -540],
      radius: 660,
      from: 100,
      to: 235,
      start: 12.4,
      duration: 2.3,
      zoom: 0.85,
    }),
    ...drawWaitingLogo("Merci, à bientôt"),
  ]);
}

export function drawSceneChange() {
  const [start, end] = [0.15, 1.5];

  return drawGroup([
    drawFootage("game"),
    drawGroup([drawFootage("camera")], {
      mask: {
        shape: "circle",
        size: 2300,
        tracks: {
          scale: [
            [start, 0],
            [end, 1, "inOut"],
          ],
        },
      },
    }),
    drawGroup(
      [
        drawRing({
          ring: {
            rotate: [
              [start, -160],
              [end, 60, "glide"],
            ],
          },
        }),
      ],
      {
        tracks: {
          // L'anneau, large de 755, suit le bord de la loupe
          scale: [
            [start, 0],
            [end, 2300 / 755, "inOut"],
          ],
        },
      }
    ),
  ]);
}

export function drawStreamAlert() {
  return drawGroup([
    drawFootage("game"),
    drawGroup(
      [
        { shape: "rect", width: 1080, height: 300, radius: 60, color: "primary" },
        drawGroup(
          [
            ...drawBurst({ count: 8, radius: 215, size: 80, start: 1.05, angle: 0 }),
            drawAvatar(150),
            drawGroup([drawRing(ringArrives(0.1, 0.8))], { scale: 0.3 }),
          ],
          { at: [-380, 0] }
        ),
        drawText("Nouveau sur le Discord", 58, {
          at: [-220, 0],
          anchor: "start",
          tracks: cardArrives([60, 0], 0.4),
        }),
      ],
      {
        at: [0, 300],
        tracks: joinTracks(cardArrives([0, 420]), cardLeaves([0, 420], 3)),
      }
    ),
  ]);
}
