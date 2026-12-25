// Verre dépoli des widgets sur une photo, sans backdrop-filter : une miniature floue du fond d'écran
// est calculée une seule fois (canvas), puis affichée derrière chaque widget à la même position que
// le fond (background-attachment: fixed). Aucun calcul de flou à chaque image.
// Impossible pour une image d'un autre site qui n'autorise pas sa lecture (CORS) : null, les widgets
// gardent alors un verre simplement plus opaque.

const WIDTH = 320;
// Trois réductions de moitié, puis autant d'agrandissements : chaque passage lisse le précédent. Même
// résultat partout, alors que Safari ignore context.filter
const BLUR_PASSES = 3;

function draw(source: CanvasImageSource, width: number, height: number, filter = "none") {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas indisponible");
  }

  context.imageSmoothingQuality = "high";
  context.filter = filter;
  context.drawImage(source, 0, 0, canvas.width, canvas.height);

  return canvas;
}

async function loadImage(source: string) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = source;
  await image.decode();

  return image;
}

function blur(canvas: HTMLCanvasElement) {
  const { width, height } = canvas;
  let result = canvas;

  for (let pass = 1; pass <= BLUR_PASSES; pass++) {
    result = draw(result, width / 2 ** pass, height / 2 ** pass);
  }

  for (let pass = BLUR_PASSES - 1; pass >= 0; pass--) {
    result = draw(result, width / 2 ** pass, height / 2 ** pass);
  }

  return result;
}

export async function createBackdrop(source: string): Promise<string | null> {
  try {
    const image = await loadImage(source);
    const height = (WIDTH * image.naturalHeight) / image.naturalWidth;

    // PNG : sur un flou agrandi, les blocs du JPEG se voient
    return blur(draw(image, WIDTH, height, "saturate(1.4)")).toDataURL("image/png");
  } catch {
    return null;
  }
}

/** La première image d'une image animée, ou null si le site qui l'héberge n'autorise pas sa lecture */
export async function createStill(source: string): Promise<string | null> {
  try {
    const image = await loadImage(source);

    return draw(image, image.naturalWidth, image.naturalHeight).toDataURL("image/jpeg", 0.92);
  } catch {
    return null;
  }
}
