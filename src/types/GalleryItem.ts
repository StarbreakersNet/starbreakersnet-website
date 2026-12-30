export type GalleryStatus = "pending" | "published" | "refused";

export type ClipProvider = "youtube" | "twitch";

export interface Capture {
  /** Nom du fichier, dans l'espace privé avant la validation et dans l'espace public après */
  path: string;
  width: number;
  height: number;
}

export interface Clip {
  provider: ClipProvider;
  /** Identifiant de la vidéo chez ce service */
  id: string;
}

/** Une capture ou un clip envoyé par un membre */
export interface GalleryItem {
  id: string;
  status: GalleryStatus;
  title: string;
  game: string;
  /** Null pour un clip */
  capture: Capture | null;
  /** Null pour une capture */
  clip: Clip | null;
  author: { username: string; tag: number };
  /** Motif du refus */
  refusal: string | null;
  createdAt: string;
  /** Null tant qu'il attend */
  reviewedAt: string | null;
}
