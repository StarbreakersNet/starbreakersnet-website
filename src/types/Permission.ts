/** Droits du back office, alignés avec public.all_permissions (supabase/migrations) */
export type Permission =
  | "slides"
  | "apps"
  | "members.read"
  | "members.disable"
  | "members.delete"
  | "roles"
  | "log"
  | "settings";
