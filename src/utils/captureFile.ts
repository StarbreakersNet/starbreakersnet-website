/** Côté le plus long, et surface d'un écran 2560 × 1440 : une capture ultra-large garde ainsi sa largeur */
const MAX_SIDE = 3840;
const MAX_AREA = 2560 * 1440;
const QUALITY = 0.88;

export interface EncodedCapture {
  file: Blob;
  width: number;
  height: number;
}

/**
 * Réduit une image et la réencode en JPEG, ce qui retire aussi ses métadonnées, dont la position GPS. Pas en
 * WebP : Safari ne sait pas en produire. Null si le navigateur ne lit pas ce fichier.
 */
export async function encodeCapture(source: Blob): Promise<EncodedCapture | null> {
  let image: ImageBitmap;

  try {
    image = await createImageBitmap(source);
  } catch {
    return null;
  }

  const scale = Math.min(
    1,
    MAX_SIDE / Math.max(image.width, image.height),
    Math.sqrt(MAX_AREA / (image.width * image.height))
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const file = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, "image/jpeg", QUALITY)
  );

  return file && { file, width: canvas.width, height: canvas.height };
}
