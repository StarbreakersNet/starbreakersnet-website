import type { AppItem } from "@/models/AppItem";
import type { AdminApp } from "@/types/AdminApp";

/** Une ligne de la table `apps`, telle que l'API la renvoie */
export interface AppRow {
  id: string;
  published: boolean;
  built_in: boolean;
  name: string;
  description: string;
  action_label: string;
  route_name: string | null;
  external_link: string | null;
  color: string;
  highlight: string;
  icon: string | null;
}

export function toApp(row: AppRow): AppItem {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    actionLabel: row.action_label,
    routeName: row.route_name,
    externalLink: row.external_link,
    color: row.color,
    highlight: row.highlight,
    icon: row.icon,
  };
}

export function toAdminApp(row: AppRow): AdminApp {
  return { ...toApp(row), published: row.published, builtIn: row.built_in };
}
