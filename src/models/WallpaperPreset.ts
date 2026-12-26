import { BRAND } from "@/assets/themes/naive.common";
import type { ScreenEdgeColors } from "@/types/ScreenEdgeColors";
import type { Wallpaper } from "@/types/Wallpaper";

export type WallpaperMotion = "aurora" | "stars" | "waves";

// Préréglages : fonds maison, avec une variante pour le thème clair au besoin
export interface WallpaperPreset {
  id: string;
  label: string;
  gradient: { dark: string; light?: string };
  /** Couleurs moyennes du dégradé en haut et en bas d'un téléphone */
  edges: { dark: ScreenEdgeColors; light?: ScreenEdgeColors };
  motion?: WallpaperMotion;
}

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: "vert-buroh",
    label: "Vert Buroh",
    edges: { dark: { top: "#116a56", bottom: "#083f34" } },
    gradient: { dark: "linear-gradient(155deg, #12705b, #0b4f41 55%, #073a30)" },
  },
  {
    id: "bordeaux",
    label: "Bordeaux",
    edges: { dark: { top: "#720b0e", bottom: BRAND.brandDeepColor } },
    gradient: { dark: `linear-gradient(155deg, #7a0c10, ${BRAND.brandDeepColor} 60%)` },
  },
  {
    id: "starbreakers",
    label: "Starbreakers",
    edges: {
      dark: { top: "#400611", bottom: "#48121a" },
      light: { top: "#f8e0e7", bottom: "#f1e1df" },
    },
    gradient: {
      dark:
        "radial-gradient(60% 50% at 15% 20%, rgb(190 30 45 / 0.85), transparent 70%)," +
        "radial-gradient(50% 45% at 85% 25%, rgb(120 40 160 / 0.75), transparent 70%)," +
        "radial-gradient(55% 50% at 70% 85%, rgb(255 120 60 / 0.55), transparent 70%)," +
        "radial-gradient(45% 40% at 20% 85%, rgb(60 20 120 / 0.8), transparent 70%)," +
        "rgb(41 0 5)",
      light:
        "radial-gradient(60% 50% at 15% 20%, rgb(255 160 170 / 0.9), transparent 70%)," +
        "radial-gradient(50% 45% at 85% 25%, rgb(200 170 255 / 0.85), transparent 70%)," +
        "radial-gradient(55% 50% at 70% 85%, rgb(255 205 150 / 0.85), transparent 70%)," +
        "radial-gradient(45% 40% at 20% 85%, rgb(170 190 255 / 0.8), transparent 70%)," +
        "rgb(250 238 240)",
    },
  },
  {
    id: "ocean",
    label: "Océan",
    edges: {
      dark: { top: "#032553", bottom: "#14214c" },
      light: { top: "#cfe6fd", bottom: "#dae4fc" },
    },
    gradient: {
      dark:
        "radial-gradient(60% 55% at 20% 15%, rgb(0 122 255 / 0.8), transparent 70%)," +
        "radial-gradient(55% 50% at 85% 70%, rgb(0 199 190 / 0.6), transparent 70%)," +
        "radial-gradient(50% 45% at 30% 90%, rgb(88 86 214 / 0.7), transparent 70%)," +
        "rgb(4 16 40)",
      light:
        "radial-gradient(60% 55% at 20% 15%, rgb(120 190 255 / 0.9), transparent 70%)," +
        "radial-gradient(55% 50% at 85% 70%, rgb(140 235 225 / 0.8), transparent 70%)," +
        "radial-gradient(50% 45% at 30% 90%, rgb(180 180 255 / 0.8), transparent 70%)," +
        "rgb(232 242 252)",
    },
  },
  {
    id: "foret",
    label: "Forêt",
    edges: {
      dark: { top: "#0b2e1a", bottom: "#1f341d" },
      light: { top: "#e2f4e0", bottom: "#eaf0d8" },
    },
    gradient: {
      dark:
        "radial-gradient(60% 55% at 80% 20%, rgb(52 199 89 / 0.6), transparent 70%)," +
        "radial-gradient(55% 50% at 15% 75%, rgb(0 128 96 / 0.75), transparent 70%)," +
        "radial-gradient(45% 40% at 60% 95%, rgb(200 170 60 / 0.45), transparent 70%)," +
        "rgb(6 26 18)",
      light:
        "radial-gradient(60% 55% at 80% 20%, rgb(170 235 170 / 0.9), transparent 70%)," +
        "radial-gradient(55% 50% at 15% 75%, rgb(150 220 200 / 0.85), transparent 70%)," +
        "radial-gradient(45% 40% at 60% 95%, rgb(250 230 160 / 0.8), transparent 70%)," +
        "rgb(238 246 236)",
    },
  },
  {
    id: "crepuscule",
    label: "Crépuscule",
    edges: {
      dark: { top: "#be4635", bottom: "#451e5a" },
      light: { top: "#fec5a4", bottom: "#f1d9f8" },
    },
    gradient: {
      dark:
        "linear-gradient(160deg, rgb(255 94 58 / 0.85), transparent 55%)," +
        "radial-gradient(70% 60% at 80% 90%, rgb(175 82 222 / 0.8), transparent 70%)," +
        "rgb(28 10 40)",
      light:
        "linear-gradient(160deg, rgb(255 190 150), transparent 60%)," +
        "radial-gradient(70% 60% at 80% 90%, rgb(220 180 255), transparent 70%)," +
        "rgb(252 236 244)",
    },
  },
  {
    id: "graphite",
    label: "Graphite",
    edges: {
      dark: { top: "#2d2d33", bottom: "#16161a" },
      light: { top: "#e8e8ec", bottom: "#dcdce2" },
    },
    gradient: {
      dark: "radial-gradient(80% 70% at 30% 20%, rgb(90 90 100), transparent 70%), rgb(22 22 26)",
      light:
        "radial-gradient(80% 70% at 30% 20%, rgb(255 255 255), transparent 70%), rgb(220 220 226)",
    },
  },
  {
    id: "aurore",
    label: "Aurore",
    motion: "aurora",
    edges: {
      dark: { top: "#050818", bottom: "#0d193b" },
      light: { top: "#ecf0fa", bottom: "#f6f8fd" },
    },
    gradient: {
      dark: "radial-gradient(90% 70% at 50% 110%, rgb(20 40 90), transparent 70%), rgb(5 8 24)",
      light:
        "radial-gradient(90% 70% at 50% 110%, rgb(255 255 255), transparent 70%), rgb(236 240 250)",
    },
  },
  {
    id: "nuit-etoilee",
    label: "Nuit étoilée",
    motion: "stars",
    edges: {
      dark: { top: "#180b2c", bottom: "#2b0d29" },
      light: { top: "#d3d1f8", bottom: "#f8dae6" },
    },
    gradient: {
      dark:
        "radial-gradient(70% 60% at 80% 10%, rgb(120 40 160 / 0.45), transparent 70%)," +
        "radial-gradient(80% 60% at 10% 100%, rgb(190 30 45 / 0.4), transparent 70%)," +
        "linear-gradient(180deg, rgb(6 6 22), rgb(18 10 40))",
      light:
        "radial-gradient(70% 60% at 80% 10%, rgb(200 170 255 / 0.7), transparent 70%)," +
        "radial-gradient(80% 60% at 10% 100%, rgb(255 180 190 / 0.7), transparent 70%)," +
        "linear-gradient(180deg, rgb(214 222 246), rgb(246 232 244))",
    },
  },
  {
    id: "vagues",
    label: "Vagues",
    motion: "waves",
    edges: {
      dark: { top: "#081230", bottom: "#00465a" },
      light: { top: "#ecf6ff", bottom: "#aadcf0" },
    },
    gradient: {
      dark: "linear-gradient(180deg, rgb(8 18 48), rgb(4 40 70) 70%, rgb(0 70 90))",
      light: "linear-gradient(180deg, rgb(236 246 255), rgb(200 230 250) 70%, rgb(170 220 240))",
    },
  },
];

export const DEFAULT_WALLPAPER: Wallpaper = { source: "preset", preset: "vert-buroh" };
