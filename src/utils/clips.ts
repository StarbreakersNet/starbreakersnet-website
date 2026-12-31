import type { Clip } from "@/types/GalleryItem";

/** Lecteur à intégrer. Twitch refuse de s'afficher sans le nom du site qui l'intègre */
export function getClipPlayerUrl({ provider, id }: Clip, autoplay: boolean) {
  return provider === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=${Number(autoplay)}`
    : `https://clips.twitch.tv/embed?clip=${id}&parent=${window.location.hostname}&autoplay=${autoplay}`;
}

/** Null pour Twitch, qui ne donne ses images qu'à une application déclarée chez lui */
export function getClipThumbnailUrl({ provider, id }: Clip) {
  return provider === "youtube" ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}
