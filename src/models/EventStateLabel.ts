import type { TagProps } from "naive-ui";
import type { EventState } from "@/types/AgendaEvent";

export const EVENT_STATE_LABELS: Record<EventState, { label: string; type: TagProps["type"] }> = {
  upcoming: { label: "À venir", type: "info" },
  ongoing: { label: "En cours", type: "success" },
  ended: { label: "Terminé", type: "default" },
  cancelled: { label: "Annulé", type: "error" },
  draft: { label: "Brouillon", type: "default" },
};
