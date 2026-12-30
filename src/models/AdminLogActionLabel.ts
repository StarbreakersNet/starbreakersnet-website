import type { AdminLogAction } from "@/types/AdminLogEntry";

export const ADMIN_LOG_ACTION_LABELS: Record<AdminLogAction, string> = {
  created: "Création",
  updated: "Modification",
  published: "Mise en ligne",
  hidden: "Masquage",
  reordered: "Changement d'ordre",
  deleted: "Suppression",
  disabled: "Désactivation",
  enabled: "Réactivation",
  role_changed: "Changement de profil",
  refused: "Refus",
};
