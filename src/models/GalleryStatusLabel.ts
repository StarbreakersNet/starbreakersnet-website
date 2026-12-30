import type { TagProps } from "naive-ui";
import type { GalleryStatus } from "@/types/GalleryItem";

export const GALLERY_STATUS_LABELS: Record<
  GalleryStatus,
  { label: string; plural: string; type: TagProps["type"] }
> = {
  pending: { label: "En attente", plural: "En attente", type: "warning" },
  published: { label: "Publié", plural: "Publiés", type: "success" },
  refused: { label: "Refusé", plural: "Refusés", type: "default" },
};
