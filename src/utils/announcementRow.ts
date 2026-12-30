import type { Announcement } from "@/types/Announcement";

/** Une ligne de la table `announcements`, telle que l'API la renvoie */
export interface AnnouncementRow {
  id: string;
  published: boolean;
  text: string;
  important: boolean;
  link: string | null;
  link_label: string | null;
  starts_at: string;
  ends_at: string | null;
}

export function toAnnouncement(row: AnnouncementRow): Announcement {
  return {
    id: row.id,
    published: row.published,
    text: row.text,
    important: row.important,
    link: row.link,
    linkLabel: row.link_label,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
  };
}
