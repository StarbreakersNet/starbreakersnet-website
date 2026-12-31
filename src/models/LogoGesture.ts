import { IconCheck, IconTrophy } from "@tabler/icons-vue";
import type { LogoAnimation, MotionKey } from "@/types/LogoMotion";
import {
  cardArrives,
  cardBeats,
  cardLeaves,
  FAST_TURN,
  iconArrives,
  iconLeaves,
  raysArrive,
  raysBeat,
  raysLeave,
  raysWait,
  ringArrives,
  ringBeats,
  ringHalfTurns,
  ringLeaves,
  ringMeasures,
  ringRefuses,
  ringTurns,
  SLOW_TURN,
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
} from "@/utils/logoGestures";
import {
  drawBurst,
  drawComet,
  drawGhostRing,
  drawGroup,
  drawIcon,
  drawPill,
  drawRaysBehindStar,
  drawRing,
  drawStar,
  drawSparks,
  drawTitleBesideStar,
} from "@/utils/logoScene";

export interface LogoGesture {
  /** Quand le morceau fait ce geste */
  state: string;
  name: string;
  description: string;
  animation: LogoAnimation;
}

export interface LogoPiece {
  id: string;
  title: string;
  description: string;
  gestures: LogoGesture[];
}

const UPLOAD_STEPS: MotionKey[] = [
  [0, -180],
  [0.8, -125, "glide"],
  [1.1, -125],
  [1.9, -60, "glide"],
  [2.3, -48],
  [3, 0, "glide"],
];

/** Un geste par morceau et par état. Toutes les animations du logo sont montées avec ceux-là */
export const LOGO_PIECES: LogoPiece[] = [
  {
    id: "etoile",
    title: "La grande étoile",
    description: "Le centre du logo. Elle s'ouvre et se ferme en un trait de lumière.",
    gestures: [
      {
        state: "Apparaît",
        name: "Le trait",
        description: "Un trait de lumière se lève, puis s'ouvre en étoile",
        animation: {
          scene: drawStar({ tracks: starArrives() }),
          duration: 1.1,
          hold: 1.1,
        },
      },
      {
        state: "Attend",
        name: "Le souffle",
        description: "Elle s'étire vers les petites étoiles quand elles passent",
        animation: {
          scene: drawStar({ tracks: starWaits(FAST_TURN, 0.08) }),
          duration: FAST_TURN,
        },
      },
      {
        state: "Réagit",
        name: "Le battement",
        description: "Elle se ramasse et rebondit",
        animation: {
          scene: drawStar({ tracks: starBeats() }),
          duration: 0.7,
          lead: 0.6,
          hold: 1.1,
        },
      },
      {
        state: "Disparaît",
        name: "Le trait, à l'envers",
        description: "Elle se ferme en un trait qui s'éteint",
        animation: {
          scene: drawStar({ tracks: starLeaves() }),
          duration: 0.72,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
      {
        state: "Au survol d'un bouton",
        name: "Le pivot",
        description: "Elle tourne sur son axe vertical",
        animation: {
          scene: drawStar({ tracks: starPivots() }),
          duration: 0.9,
          lead: 0.6,
          hold: 1.1,
        },
      },
    ],
  },
  {
    id: "etoile-arriere",
    title: "L'étoile arrière",
    description:
      "Ses pointes dépassent entre les branches de la grande. En attendant, elle ne disparaît jamais.",
    gestures: [
      {
        state: "Apparaît",
        name: "Le déploiement",
        description: "Elle sort de derrière la grande en tournant d'un demi-tour",
        animation: {
          scene: drawRaysBehindStar(raysArrive()),
          duration: 1,
          hold: 1.1,
        },
      },
      {
        state: "Attend",
        name: "La marée",
        description: "Elle s'allonge et se retire tout doucement, sans tourner",
        animation: {
          scene: drawRaysBehindStar(raysWait()),
          duration: SLOW_TURN,
        },
      },
      {
        state: "Réagit",
        name: "Le jaillissement",
        description: "Elle rentre un peu, puis jaillit",
        animation: {
          scene: drawRaysBehindStar(raysBeat()),
          duration: 0.85,
          lead: 0.6,
          hold: 1.1,
        },
      },
      {
        state: "Disparaît",
        name: "Le repli",
        description: "Elle rentre derrière la grande en tournant",
        animation: {
          scene: drawRaysBehindStar(raysLeave()),
          duration: 0.45,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
    ],
  },
  {
    id: "anneau",
    title: "L'anneau",
    description: "Ce sont toujours les deux petites étoiles qui le dessinent ou l'effacent.",
    gestures: [
      {
        state: "Apparaît",
        name: "Le tracé",
        description: "Les étoiles dessinent l'anneau et brillent à la fin",
        animation: {
          scene: drawRing(ringArrives()),
          duration: 1.7,
          hold: 1.1,
        },
      },
      {
        state: "Attend",
        name: "Le tour",
        description: "En 1,3 s quand on attend, en 16 s pour l'ambiance",
        animation: {
          scene: drawRing(ringTurns()),
          duration: FAST_TURN,
        },
      },
      {
        state: "Réagit",
        name: "Le battement",
        description: "Il gonfle et revient",
        animation: {
          scene: drawRing(ringBeats()),
          duration: 0.6,
          lead: 0.6,
          hold: 1.1,
        },
      },
      {
        state: "Disparaît",
        name: "Le tracé, à l'envers",
        description: "Les étoiles repartent et effacent l'anneau derrière elles",
        animation: {
          scene: drawRing(ringLeaves()),
          duration: 1.05,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
      {
        state: "Quand son sujet change",
        name: "Le demi-tour",
        description: "Il se cale après un grand élan",
        animation: {
          scene: drawRing(ringHalfTurns()),
          duration: 1.3,
          lead: 0.6,
          hold: 1.1,
        },
      },
      {
        state: "Quand c'est refusé",
        name: "Le non",
        description: "Il secoue la tête. Au ralenti, il salue",
        animation: {
          scene: drawRing(ringRefuses()),
          duration: 0.95,
          lead: 0.6,
          hold: 1.1,
        },
      },
      {
        state: "Pendant un envoi",
        name: "La jauge",
        description: "Il montre une avancée, ou un temps qui reste",
        animation: {
          scene: drawGroup([drawGhostRing(), drawRing(ringMeasures(UPLOAD_STEPS))]),
          duration: 3,
          hold: 1.1,
        },
      },
    ],
  },
  {
    id: "petites-etoiles",
    title: "Les petites étoiles",
    description: "Elles restent droites, même quand l'anneau tourne.",
    gestures: [
      {
        state: "Apparaissent",
        name: "L'éclosion",
        description: "Elles grandissent et se posent, en fondu jusqu'au bout",
        animation: {
          scene: drawSparks(sparkArrives()),
          duration: 0.6,
          hold: 1.1,
        },
      },
      {
        state: "Attendent",
        name: "La brillance",
        description: "Elles gonflent un instant, l'une après l'autre",
        animation: {
          scene: drawSparks(sparkShines(0.4), sparkShines(0.54)),
          duration: 3,
        },
      },
      {
        state: "Réagissent",
        name: "Les éclats",
        description: "Elles partent du centre et s'éteignent",
        animation: {
          scene: drawGroup(drawBurst({ count: 6, radius: 460, size: 190 })),
          duration: 0.9,
          lead: 0.4,
          hold: 1.1,
          poster: 0.4,
        },
      },
      {
        state: "Disparaissent",
        name: "L'extinction",
        description: "Elles rétrécissent en fondu",
        animation: {
          scene: drawSparks(sparkLeaves()),
          duration: 0.25,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
      {
        state: "Dans un fond",
        name: "L'étoile filante",
        description: "Elle passe avec sa traînée, sans attirer l'œil",
        animation: {
          scene: drawComet({
            at: [-60, 420],
            radius: 560,
            from: -118,
            to: 8,
            start: 0.2,
            duration: 2.2,
            zoom: 1.2,
          }),
          duration: 3,
          poster: 1.4,
        },
      },
    ],
  },
  {
    id: "centre",
    title: "Au centre",
    description:
      "Une icône, un chiffre ou une photo, à la place de l'étoile. En attendant, rien ne bouge.",
    gestures: [
      {
        state: "Apparaît",
        name: "La pose",
        description: "Elle grandit et se pose",
        animation: {
          scene: drawIcon(IconCheck, { size: 560, tracks: iconArrives() }),
          duration: 0.4,
          hold: 1.1,
        },
      },
      {
        state: "Réagit",
        name: "Le battement",
        description: "Celui de l'étoile",
        animation: {
          scene: drawIcon(IconTrophy, { size: 560, tracks: starBeats() }),
          duration: 0.7,
          lead: 0.6,
          hold: 1.1,
        },
      },
      {
        state: "Disparaît",
        name: "Le retrait",
        description: "Elle rétrécit et laisse la place",
        animation: {
          scene: drawIcon(IconCheck, { size: 560, tracks: iconLeaves() }),
          duration: 0.25,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
    ],
  },
  {
    id: "autour",
    title: "Autour",
    description: "Une carte, un bouton ou un message.",
    gestures: [
      {
        state: "Apparaît",
        name: "La glissade",
        description: "Elle arrive en fondu depuis son bord",
        animation: {
          scene: drawPill("Rejoindre", 110, { tracks: cardArrives([0, 320]) }),
          duration: 0.7,
          hold: 1.1,
        },
      },
      {
        state: "Réagit",
        name: "Le battement",
        description: "Celui de l'étoile, deux fois moins fort",
        animation: {
          scene: drawPill("Rejoindre", 110, { tracks: cardBeats() }),
          duration: 0.7,
          lead: 0.6,
          hold: 1.1,
        },
      },
      {
        state: "Disparaît",
        name: "La glissade, à l'envers",
        description: "Elle repart par le même bord",
        animation: {
          scene: drawPill("Rejoindre", 110, { tracks: cardLeaves([0, 320]) }),
          duration: 0.5,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
    ],
  },
  {
    id: "titres",
    title: "Le nom et les titres",
    description: "Ils n'existent qu'à côté de l'étoile, qui les cache et les montre.",
    gestures: [
      {
        state: "Apparaît",
        name: "La sortie",
        description: "Il sort de derrière l'étoile",
        animation: {
          scene: drawTitleBesideStar(titleArrives([-960, 0])),
          duration: 0.85,
          hold: 1.1,
        },
      },
      {
        state: "Disparaît",
        name: "La rentrée",
        description: "Il repasse derrière l'étoile",
        animation: {
          scene: drawTitleBesideStar(titleLeaves([-960, 0])),
          duration: 0.5,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
    ],
  },
];
