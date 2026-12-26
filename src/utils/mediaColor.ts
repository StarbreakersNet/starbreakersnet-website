type Media = HTMLImageElement | HTMLVideoElement;

const SAMPLES = 16;

/** Lève une erreur si le média vient d'un site qui n'autorise pas sa lecture */
function readAverage(media: Media) {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;

  context.canvas.width = SAMPLES;
  context.canvas.height = SAMPLES;
  context.drawImage(media, 0, 0, SAMPLES, SAMPLES);

  const { data } = context.getImageData(0, 0, SAMPLES, SAMPLES);
  const channels = [0, 1, 2].map(channel => {
    const values = data.filter((_, index) => index % 4 === channel);

    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  });

  return `rgb(${channels.join(" ")})`;
}

/** Un canvas ne relit une image d'un autre site que si elle a été chargée avec son accord */
async function loadReadableCopy(src: string) {
  const copy = new Image();

  copy.crossOrigin = "anonymous";
  copy.src = src;
  await copy.decode();

  return copy;
}

/** La couleur moyenne d'une image ou d'une vidéo, ou null si son site n'autorise pas sa lecture */
export async function getMediaColor(media: Media): Promise<string | null> {
  let color: string | null = null;

  try {
    color = readAverage(
      media instanceof HTMLImageElement ? await loadReadableCopy(media.src) : media
    );
  } catch {
    color = null;
  }

  return color;
}
