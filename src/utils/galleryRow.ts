import type { ClipProvider, GalleryItem, GalleryStatus } from "@/types/GalleryItem";

// Les limites de la base
export const GALLERY_TITLE_MAX = 80;
export const GALLERY_GAME_MAX = 60;

/** Une ligne de la vue `gallery_feed`, telle que l'API la renvoie */
export interface GalleryRow {
  id: string;
  status: GalleryStatus;
  title: string;
  game: string;
  file_path: string | null;
  width: number | null;
  height: number | null;
  clip_provider: ClipProvider | null;
  clip_id: string | null;
  refusal: string | null;
  created_at: string;
  reviewed_at: string | null;
  author_username: string;
  author_tag: number;
}

export function toGalleryItem(row: GalleryRow): GalleryItem {
  return {
    id: row.id,
    status: row.status,
    title: row.title,
    game: row.game,
    capture: row.file_path ? { path: row.file_path, width: row.width!, height: row.height! } : null,
    clip: row.clip_provider ? { provider: row.clip_provider, id: row.clip_id! } : null,
    author: { username: row.author_username, tag: row.author_tag },
    refusal: row.refusal,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at,
  };
}
