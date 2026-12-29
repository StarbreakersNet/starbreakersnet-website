import type { ThemeColors } from "@/assets/themes/naive.common";

type Hsv = [hue: number, saturation: number, value: number];

// Contrastes du blanc sur chaque couleur, tels que la charte les fixe
const PANEL_CONTRAST = 11;
const ACTION_CONTRAST = 5.8;
const ACTION_HOVER_CONTRAST = 4.6;
const ACTION_PRESSED_CONTRAST = 8;

const STEP = 0.005;

function hexToHsv(hex: string): Hsv {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map(
    start => parseInt(hex.slice(start, start + 2), 16) / 255
  );
  const max = Math.max(red, green, blue);
  const range = max - Math.min(red, green, blue);
  let hue = 0;

  if (range && max === red) {
    hue = ((green - blue) / range + 6) % 6;
  } else if (range && max === green) {
    hue = (blue - red) / range + 2;
  } else if (range) {
    hue = (red - green) / range + 4;
  }

  return [hue, max ? range / max : 0, max];
}

function hsvToRgb([hue, saturation, value]: Hsv) {
  return [5, 3, 1].map(offset => {
    const position = (offset + hue) % 6;

    return value - value * saturation * Math.max(0, Math.min(position, 4 - position, 1));
  });
}

function hsvToHex(color: Hsv) {
  const channels = hsvToRgb(color).map(channel =>
    Math.round(channel * 255)
      .toString(16)
      .padStart(2, "0")
  );

  return `#${channels.join("")}`;
}

function contrastWithWhite(color: Hsv) {
  const [red = 0, green = 0, blue = 0] = hsvToRgb(color).map(channel =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );

  return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
}

/** La même teinte, assombrie jusqu'à ce que le blanc y atteigne le contraste demandé */
function darken([hue, saturation, value]: Hsv, contrast: number) {
  let darkened = value;

  while (contrastWithWhite([hue, saturation, darkened]) < contrast) {
    darkened -= STEP;
  }

  return hsvToHex([hue, saturation, darkened]);
}

/** La version éclairée de la couleur d'une tuile, pour son coin en haut à gauche */
export function getTileHighlight(color: string) {
  const [hue, saturation, value] = hexToHsv(color);

  return hsvToHex([hue, saturation * 0.75, Math.min(1, value * 1.25 + 0.15)]);
}

/** L'aplat d'une diapo d'app, tiré de la couleur de sa tuile */
export function getPanelColor(color: string) {
  return darken(hexToHsv(color), PANEL_CONTRAST);
}

/** Le thème d'une diapo : son aplat, et les états de son bouton principal dans la même teinte */
export function getSlideColors(color: string): Partial<ThemeColors> {
  const [hue, saturation] = hexToHsv(color);
  // Une teinte à peine colorée (GitHub) reste neutre, les autres sont ravivées
  const vividSaturation =
    saturation > 0.3 ? Math.min(0.88, Math.max(0.76, saturation * 1.1)) : saturation * 1.1;
  const vivid: Hsv = [hue, vividSaturation, 1];

  return {
    bodyColor: color,
    baseColor: "#fff",
    primaryColor: darken(vivid, ACTION_CONTRAST),
    primaryColorHover: darken(vivid, ACTION_HOVER_CONTRAST),
    primaryColorPressed: darken(vivid, ACTION_PRESSED_CONTRAST),
  };
}
