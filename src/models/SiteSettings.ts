export interface SiteSettings {
  /** Le site est masqué aux visiteurs */
  maintenance: boolean;
  /** Vide pour le message habituel */
  maintenanceMessage: string;
  discordInvite: string;
  discordServerId: string;
  youtubePlaylistId: string;
}

/** Quand la base ne répond pas, alignés avec la table site_settings (supabase/migrations) */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  maintenance: false,
  maintenanceMessage: "",
  discordInvite: "https://discord.gg/aVAqbsH2Ca",
  discordServerId: "674668711566639114",
  youtubePlaylistId: "PLRyncVRdYNSJIUIHfr8f5Tewxmab2BtIj",
};
