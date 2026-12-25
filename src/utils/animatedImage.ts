const GIF_PATTERN = /\.gif(?:[?#]|$)/i;

async function hasSeveralFrames(response: Response) {
  const type = response.headers.get("content-type")?.split(";")[0] ?? "";
  let animated = type === "image/gif";

  // Reconnaît aussi un GIF fixe, et les WebP, AVIF et PNG animés
  if ("ImageDecoder" in window && response.body && (await ImageDecoder.isTypeSupported(type))) {
    const decoder = new ImageDecoder({ data: response.body, type });

    // Avant la fin du téléchargement, un GIF fixe est annoncé comme animé
    await decoder.completed;
    animated = (decoder.tracks.selectedTrack?.frameCount ?? 1) > 1;
    decoder.close();
  }

  return animated;
}

/** Vrai pour un GIF animé et ses équivalents, dont une miniature fixe ne suivrait pas les couleurs */
export async function isAnimatedImage(source: string) {
  try {
    return await hasSeveralFrames(await fetch(source));
  } catch {
    // Site qui n'autorise pas la lecture de ses images : il ne reste que l'adresse
    return GIF_PATTERN.test(source);
  }
}
