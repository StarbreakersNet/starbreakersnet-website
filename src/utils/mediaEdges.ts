import type { ScreenEdgeColors } from "@/types/ScreenEdgeColors";

type Media = HTMLImageElement | HTMLVideoElement;

const SAMPLES = 16;

function averageRow(context: CanvasRenderingContext2D, row: number) {
  const { data } = context.getImageData(0, row, SAMPLES, 1);
  const channels = [0, 1, 2].map(channel => {
    const values = data.filter((_, index) => index % 4 === channel);

    return Math.round(values.reduce((sum, value) => sum + value, 0) / SAMPLES);
  });

  return `rgb(${channels.join(" ")})`;
}

/** `media` tel qu'il s'affiche dans `frame` en `object-fit: cover`. Lève une erreur s'il est illisible. */
function readEdges(media: Media, frame: Media): ScreenEdgeColors {
  const isVideo = media instanceof HTMLVideoElement;
  const width = isVideo ? media.videoWidth : media.naturalWidth;
  const height = isVideo ? media.videoHeight : media.naturalHeight;
  const scale = Math.max(frame.clientWidth / width, frame.clientHeight / height);
  const shownWidth = frame.clientWidth / scale;
  const shownHeight = frame.clientHeight / scale;
  const x = (width - shownWidth) / 2;
  const y = (height - shownHeight) / 2;
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;

  context.canvas.width = SAMPLES;
  context.canvas.height = SAMPLES;
  context.imageSmoothingQuality = "high";
  context.drawImage(media, x, y, shownWidth, shownHeight, 0, 0, SAMPLES, SAMPLES);

  return { top: averageRow(context, 0), bottom: averageRow(context, SAMPLES - 1) };
}

/** Un canvas ne relit une image d'un autre site que si elle a été chargée avec son accord */
async function readCopyEdges(image: HTMLImageElement) {
  const copy = new Image();

  copy.crossOrigin = "anonymous";
  copy.src = image.src;
  await copy.decode();

  return readEdges(copy, image);
}

/** Les couleurs du haut et du bas d'un fond d'écran, ou null si son site n'autorise pas sa lecture */
export async function getMediaEdges(media: Media): Promise<ScreenEdgeColors | null> {
  const isForeignImage =
    media instanceof HTMLImageElement &&
    new URL(media.src, location.href).origin !== location.origin;
  let colors: ScreenEdgeColors | null = null;

  try {
    colors = isForeignImage ? await readCopyEdges(media) : readEdges(media, media);
  } catch {
    colors = null;
  }

  return colors;
}
