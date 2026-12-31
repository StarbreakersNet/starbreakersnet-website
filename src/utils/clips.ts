import type { Clip } from "@/types/GalleryItem";
import { normalizeUrl } from "@/utils/url";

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

const YOUTUBE_ID = /^[\w-]{11}$/;
const TWITCH_ID = /^[\w-]{1,100}$/;

function findYoutubeId({ hostname, pathname, searchParams }: URL) {
  const parts = pathname.split("/").filter(Boolean);

  if (hostname === "youtu.be") {
    return parts[0];
  }
  return ["shorts", "live", "embed"].includes(parts[0] ?? "") ? parts[1] : searchParams.get("v");
}

function findTwitchId({ hostname, pathname }: URL) {
  const parts = pathname.split("/").filter(Boolean);

  // twitch.tv/<chaîne>/clip/<id>, ou clips.twitch.tv/<id>
  return hostname === "clips.twitch.tv" ? parts[0] : parts[parts.indexOf("clip") + 1];
}

/** Le clip que désigne cette adresse, ou null si ce n'est ni une vidéo YouTube ni un clip Twitch */
export function parseClipLink(link: string): Clip | null {
  const address = normalizeUrl(link);

  if (!address) {
    return null;
  }

  const url = new URL(address);
  url.hostname = url.hostname.replace(/^(www|m)\./, "");

  if (["youtube.com", "youtu.be"].includes(url.hostname)) {
    const id = findYoutubeId(url);

    return id && YOUTUBE_ID.test(id) ? { provider: "youtube", id } : null;
  }
  if (
    url.hostname === "clips.twitch.tv" ||
    (url.hostname === "twitch.tv" && url.pathname.includes("/clip/"))
  ) {
    const id = findTwitchId(url);

    return id && TWITCH_ID.test(id) ? { provider: "twitch", id } : null;
  }
  return null;
}
