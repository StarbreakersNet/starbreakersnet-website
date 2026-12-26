// Luminosité de ce qui est affiché derrière un élément, lue dans la page : le CSS ne la donne pas

type Color = [red: number, green: number, blue: number, alpha: number];

const COLOR_PATTERN = /(?:rgba?|color)\([^)]+\)/g;

let sharedContext: CanvasRenderingContext2D | null = null;

function getContext() {
  sharedContext ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });

  return sharedContext;
}

function toLuminance([red, green, blue]: Color) {
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Les couleurs d'un style calculé, toujours écrites `rgb(18, 112, 91)` ou `color(srgb 0.1 0.4 0.3 / 0.5)` */
function parseColors(value: string): Color[] {
  return (value.match(COLOR_PATTERN) ?? []).map(color => {
    const scale = color.startsWith("color") ? 1 : 255;
    const [red = 0, green = 0, blue = 0, alpha = 1] = (
      color.replace("srgb", "").match(/[\d.]+/g) ?? []
    ).map(Number);

    return [red / scale, green / scale, blue / scale, alpha];
  });
}

/** Vide si l'élément laisse voir ce qu'il a derrière lui */
function readBackground({ backgroundColor, backgroundImage }: CSSStyleDeclaration) {
  const colors = [...parseColors(backgroundImage), ...parseColors(backgroundColor)];

  return colors.filter(([, , , alpha]) => alpha > 0.9).map(toLuminance);
}

function isLoaded(media: HTMLImageElement | HTMLVideoElement) {
  return media instanceof HTMLVideoElement
    ? media.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
    : media.complete && media.naturalWidth > 0;
}

/** Lève une erreur si le média vient d'un site qui n'autorise pas sa lecture */
function readMedia(
  media: HTMLImageElement | HTMLVideoElement,
  fit: string,
  area: DOMRect,
  columns: number
) {
  const context = getContext();
  const luminances: number[] = [];

  if (context && isLoaded(media)) {
    const box = media.getBoundingClientRect();
    const width = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth;
    const height = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight;
    const scales = [box.width / width, box.height / height];
    const scale = fit === "contain" ? Math.min(...scales) : Math.max(...scales);
    const left = area.x - box.x + (width * scale - box.width) / 2;
    const top = area.y - box.y + (height * scale - box.height) / 2;

    context.canvas.width = columns;
    context.canvas.height = columns / 2;
    context.drawImage(
      media,
      left / scale,
      top / scale,
      area.width / scale,
      area.height / scale,
      0,
      0,
      columns,
      columns / 2
    );

    const { data } = context.getImageData(0, 0, columns, columns / 2);

    for (let index = 0; index < data.length; index += 4) {
      const [red = 0, green = 0, blue = 0, alpha = 0] = data.subarray(index, index + 4);

      if (alpha > 127) {
        luminances.push(toLuminance([red / 255, green / 255, blue / 255, 1]));
      }
    }
  }

  return luminances;
}

function isMedia(element: Element) {
  return element instanceof HTMLImageElement || element instanceof HTMLVideoElement;
}

function readElement(element: Element, area: DOMRect, columns: number) {
  const style = getComputedStyle(element);
  let luminances: number[] = [];

  if (Number(style.opacity) > 0.5) {
    luminances = isMedia(element)
      ? readMedia(element, style.objectFit, area, columns)
      : readBackground(style);
  }

  return luminances;
}

/** Les éléments sous `element`, du plus proche au plus lointain. Vide s'il est hors de l'écran ou inerte. */
function getElementsBelow(element: Element, { x, y, width, height }: DOMRect) {
  const stack = document.elementsFromPoint(x + width / 2, y + height / 2);
  const position = stack.indexOf(element);
  const below = position < 0 ? [] : stack.slice(position + 1);

  // Le fond de <body> se peint derrière tout le reste, même derrière un z-index négatif
  return [
    ...below.filter(item => item !== document.body && item !== document.documentElement),
    ...(position < 0 ? [] : [document.body]),
  ];
}

/**
 * Les luminosités (0 à 1) relevées sous l'élément, aucune s'il est caché, ou null si elles ne
 * peuvent pas être lues. Une image est relevée sur `columns` colonnes, et moitié moins de lignes.
 * Ne voit ni les éléments en `pointer-events: none`, ni les pseudo-éléments.
 */
export function readBackdropLuminance(
  element: Element,
  columns: number,
  ignoreMedia: boolean
): number[] | null {
  const area = element.getBoundingClientRect();

  try {
    const elements = getElementsBelow(element, area).filter(item => !ignoreMedia || !isMedia(item));

    for (const item of elements) {
      const luminances = readElement(item, area, columns);

      if (luminances.length) {
        return luminances;
      }
    }

    return [];
  } catch {
    // Un canvas qui a reçu un média protégé ne se relit plus jamais
    sharedContext = null;

    return null;
  }
}
