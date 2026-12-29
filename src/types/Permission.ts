/** Droits du back office, alignés avec public.is_valid_permissions (supabase/migrations) */
export type Permission =
  | "slides"
  | "apps"
  | "members.read"
  | "members.disable"
  | "members.delete"
  | "roles"
  | "log";
