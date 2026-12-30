import type { TagProps } from "naive-ui";
import type { AnnouncementState } from "@/types/Announcement";

export const ANNOUNCEMENT_STATE_LABELS: Record<
  AnnouncementState,
  { label: string; plural: string; type: TagProps["type"] }
> = {
  online: { label: "En ligne", plural: "En ligne", type: "success" },
  scheduled: { label: "Programmée", plural: "Programmées", type: "info" },
  draft: { label: "Brouillon", plural: "Brouillons", type: "default" },
  ended: { label: "Terminée", plural: "Terminées", type: "default" },
};
