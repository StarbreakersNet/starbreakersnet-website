import type { AppItem } from "@/models/AppItem";
import type { AdminApp } from "@/types/AdminApp";
import type { AppDraft } from "@/types/AppDraft";
import { getTileHighlight } from "@/utils/slideColors";
import { normalizeUrl } from "@/utils/url";

// Alignés avec les contraintes de la table apps (supabase/migrations)
export const APP_NAME_MAX = 30;
export const APP_DESCRIPTION_MAX = 200;
export const APP_ACTION_LABEL_MAX = 40;
export const APP_ICON_MAX = 50000;

const DEFAULT_COLOR = "#1f5f8b";

export function createAppDraft(app?: AdminApp): AppDraft {
  return {
    published: app?.published ?? false,
    name: app?.name ?? "",
    description: app?.description ?? "",
    actionLabel: app?.actionLabel ?? "",
    target: app?.routeName ? "page" : "link",
    routeName: app?.routeName ?? null,
    externalLink: app?.externalLink ?? "",
    color: app?.color ?? DEFAULT_COLOR,
    highlight: app?.highlight ?? getTileHighlight(DEFAULT_COLOR),
    icon: app?.icon ?? null,
  };
}

/** L'app telle que l'accueil la montrera */
export function toDraftApp(draft: AppDraft, app?: AdminApp): AppItem {
  const isPage = draft.target === "page";

  return {
    id: app?.id ?? "draft",
    name: draft.name.trim(),
    description: draft.description.trim(),
    actionLabel: draft.actionLabel.trim(),
    routeName: isPage ? draft.routeName : null,
    externalLink: isPage ? null : normalizeUrl(draft.externalLink),
    color: draft.color.toLowerCase(),
    highlight: draft.highlight.toLowerCase(),
    icon: draft.icon ?? (app ? null : ""),
  };
}
