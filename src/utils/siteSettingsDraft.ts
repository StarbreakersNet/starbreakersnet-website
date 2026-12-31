import type { SiteSettings } from "@/models/SiteSettings";
import type { SiteSettingsRow } from "@/utils/siteSettingsRow";
import { normalizeUrl } from "@/utils/url";

// Alignés avec les contraintes de la table site_settings (supabase/migrations)
export const MAINTENANCE_MESSAGE_MAX = 200;

export function isDiscordServerId(value: string) {
  return /^\d{17,20}$/.test(value);
}

export function isPlaylistId(value: string) {
  return /^[\w-]{10,64}$/.test(value);
}

/** L'identifiant contenu dans le lien d'une playlist, ou le texte lui-même si ce n'est pas un lien */
export function readPlaylistId(input: string) {
  const value = input.trim();

  return value.includes("/")
    ? (new URL(normalizeUrl(value) ?? "about:blank").searchParams.get("list") ?? "")
    : value;
}

export function toSiteSettingsRow(draft: SiteSettings): SiteSettingsRow {
  return {
    maintenance: draft.maintenance,
    maintenance_message: draft.maintenanceMessage.trim(),
    discord_invite: normalizeUrl(draft.discordInvite) ?? "",
    discord_server_id: draft.discordServerId.trim(),
    youtube_playlist_id: readPlaylistId(draft.youtubePlaylistId),
  };
}
