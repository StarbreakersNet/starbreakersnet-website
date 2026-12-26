// Luminosité de ce qui est affiché derrière un élément, lue dans la page : le CSS ne la donne pas

type Color = [red: number, green: number, blue: number, alpha: number];

const COLOR_PATTERN = /(?:rgba?|color)\([^)]+\)/g;

// En pixels à l'écran : le flou du verre efface les détails plus petits
const CELL_SIZE = 32;

/** Une image ou une vidéo réduite à la luminosité de chaque carré de l'écran, NaN là où elle est transparente */
interface Snapshot {
  box: DOMRect;
  columns: number;
  rows: number;
  luminances: number[];
}

let sharedContext: CanvasRenderingContext2D | null = null;

// Relevé partagé par tous les verres posés sur le même fond, null s'il ne peut pas être lu
const snapshots = new Map<Element, Snapshot | null>();

/** À appeler avant chaque série de mesures : une vidéo a changé d'image depuis la dernière */
export function clearSnapshots() {
  snapshots.clear();
}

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
function takeSnapshot(media: HTMLImageElement | HTMLVideoElement, fit: string): Snapshot {
  const box = media.getBoundingClientRect();
  const columns = Math.max(1, Math.ceil(box.width / CELL_SIZE));
  const rows = Math.max(1, Math.ceil(box.height / CELL_SIZE));
  const luminances: number[] = [];
  const context = getContext();

  if (context) {
    const width = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth;
    const height = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight;
    const scales = [box.width / width, box.height / height];
    const scale = fit === "contain" ? Math.min(...scales) : Math.max(...scales);

    context.canvas.width = columns;
    context.canvas.height = rows;
    context.imageSmoothingQuality = "medium";
    context.drawImage(
      media,
      (width - box.width / scale) / 2,
      (height - box.height / scale) / 2,
      box.width / scale,
      box.height / scale,
      0,
      0,
      columns,
      rows
    );

    const { data } = context.getImageData(0, 0, columns, rows);

    for (let index = 0; index < data.length; index += 4) {
      const [red = 0, green = 0, blue = 0, alpha = 0] = data.subarray(index, index + 4);

      luminances.push(alpha > 127 ? toLuminance([red / 255, green / 255, blue / 255, 1]) : NaN);
    }
  }

  return { box, columns, rows, luminances };
}

function getSnapshot(media: HTMLImageElement | HTMLVideoElement, fit: string) {
  let snapshot = snapshots.get(media);

  if (snapshot === undefined) {
    try {
      snapshot = takeSnapshot(media, fit);
    } catch {
      // Un canvas qui a reçu un média protégé ne se relit plus jamais
      sharedContext = null;
      snapshot = null;
    }

    snapshots.set(media, snapshot);
  }

  return snapshot;
}

/** Ce que l'image montre sous la zone, ou null si elle ne peut pas être lue */
function readMedia(media: HTMLImageElement | HTMLVideoElement, fit: string, area: DOMRect) {
  let luminances: number[] | null = [];

  if (isLoaded(media)) {
    const snapshot = getSnapshot(media, fit);

    luminances = snapshot && readCells(snapshot, area);
  }

  return luminances;
}

function readCells({ box, columns, rows, luminances }: Snapshot, area: DOMRect) {
  const width = box.width / columns;
  const height = box.height / rows;

  return luminances.filter((luminance, index) => {
    const x = box.x + (index % columns) * width;
    const y = box.y + Math.floor(index / columns) * height;
    const isUnder =
      x < area.right && x + width > area.left && y < area.bottom && y + height > area.top;

    return isUnder && !Number.isNaN(luminance);
  });
}

function isMedia(element: Element) {
  return element instanceof HTMLImageElement || element instanceof HTMLVideoElement;
}

function readElement(element: Element, area: DOMRect) {
  const style = getComputedStyle(element);
  let luminances: number[] | null = [];

  if (Number(style.opacity) > 0.5) {
    luminances = isMedia(element)
      ? readMedia(element, style.objectFit, area)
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
 * peuvent pas être lues. Ne voit ni les éléments en `pointer-events: none`, ni les pseudo-éléments.
 */
export function readBackdropLuminance(element: Element, ignoreMedia: boolean): number[] | null {
  const area = element.getBoundingClientRect();
  const elements = getElementsBelow(element, area).filter(item => !ignoreMedia || !isMedia(item));

  for (const item of elements) {
    const luminances = readElement(item, area);

    if (!luminances || luminances.length) {
      return luminances;
    }
  }

  return [];
}
