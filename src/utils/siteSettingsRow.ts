import type { SiteSettings } from "@/models/SiteSettings";

/** La ligne de la table `site_settings`, telle que l'API la renvoie */
export interface SiteSettingsRow {
  maintenance: boolean;
  maintenance_message: string;
  discord_invite: string;
  discord_server_id: string;
  youtube_playlist_id: string;
}

export function toSiteSettings(row: SiteSettingsRow): SiteSettings {
  return {
    maintenance: row.maintenance,
    maintenanceMessage: row.maintenance_message,
    discordInvite: row.discord_invite,
    discordServerId: row.discord_server_id,
    youtubePlaylistId: row.youtube_playlist_id,
  };
}
