export type AdminLogAction =
  | "created"
  | "updated"
  | "published"
  | "hidden"
  | "reordered"
  | "deleted"
  | "disabled"
  | "enabled"
  | "role_changed"
  | "refused";

/** Une action faite dans le back office */
export interface AdminLogEntry {
  id: string;
  at: string;
  actorId: string | null;
  actorName: string;
  /** Route de l'écran principal du module, voir models/AdminModule.ts */
  module: string;
  action: AdminLogAction;
  targetId: string | null;
  targetName: string;
  detail: string | null;
}
