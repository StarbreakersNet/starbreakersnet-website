import type { AppItem } from "@/models/AppItem";

export interface AdminApp extends AppItem {
  published: boolean;
  /** App du site lui-même : elle se masque, mais ne se supprime pas */
  builtIn: boolean;
}
