type Rgb = [red: number, green: number, blue: number];

function hexToRgb(hex: string): Rgb {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map(start =>
    parseInt(hex.slice(start, start + 2), 16)
  );

  return [red, green, blue];
}

/** Une couleur calculée par le navigateur ("rgba(255, 255, 255, 0.16)"), écrite "#FFFFFF à 16 %" */
export function formatComputedColor(color: string) {
  const [red = 0, green = 0, blue = 0, alpha = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
  const channels = [red, green, blue].map(channel => channel.toString(16).padStart(2, "0"));
  const hex = `#${channels.join("")}`.toUpperCase();

  return alpha < 1 ? `${hex} à ${Math.round(alpha * 100)} %` : hex;
}

function formatHsl([red, green, blue]: Rgb) {
  const max = Math.max(red, green, blue) / 255;
  const min = Math.min(red, green, blue) / 255;
  const range = max - min;
  const lightness = (max + min) / 2;
  const saturation = range ? range / (1 - Math.abs(2 * lightness - 1)) : 0;
  let hue = 0;

  if (range && max === red / 255) {
    hue = ((green - blue) / 255 / range + 6) % 6;
  } else if (range && max === green / 255) {
    hue = (blue - red) / 255 / range + 2;
  } else if (range) {
    hue = (red - green) / 255 / range + 4;
  }

  return `${Math.round(hue * 60)}°, ${Math.round(saturation * 100)} %, ${Math.round(lightness * 100)} %`;
}

function formatCmyk(rgb: Rgb) {
  const brightest = Math.max(...rgb) / 255;
  const inks = rgb.map(channel =>
    brightest ? Math.round((1 - channel / 255 / brightest) * 100) : 0
  );

  return [...inks, Math.round((1 - brightest) * 100)].join(", ");
}

/** Les écritures d'une couleur, de l'écran à l'imprimeur */
export function getColorNotations(hex: string) {
  const rgb = hexToRgb(hex);

  return [
    { name: "Hex", value: hex.toUpperCase() },
    { name: "RVB", value: rgb.join(", ") },
    { name: "TSL", value: formatHsl(rgb) },
    { name: "CMJN", value: formatCmyk(rgb) },
  ];
}

function getLuminance(hex: string) {
  const [red = 0, green = 0, blue = 0] = hexToRgb(hex).map(channel => {
    const value = channel / 255;

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Contraste entre deux couleurs, de 1 à 21, tel que le définissent les règles WCAG */
export function getContrast(first: string, second: string) {
  const luminances = [getLuminance(first), getLuminance(second)];

  return (Math.max(...luminances) + 0.05) / (Math.min(...luminances) + 0.05);
}
