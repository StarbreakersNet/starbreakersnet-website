import type { Announcement } from "@/types/Announcement";
import type { AnnouncementDraft } from "@/types/AnnouncementDraft";
import type { AnnouncementRow } from "@/utils/announcementRow";
import { normalizeUrl } from "@/utils/url";

// Alignés avec les contraintes de la table announcements (supabase/migrations)
export const ANNOUNCEMENT_TEXT_MAX = 160;
export const ANNOUNCEMENT_LINK_LABEL_MAX = 30;

const MINUTE = 60_000;

export function createAnnouncementDraft(announcement?: Announcement): AnnouncementDraft {
  return {
    published: announcement?.published ?? false,
    text: announcement?.text ?? "",
    important: announcement?.important ?? false,
    link: announcement?.link ?? "",
    linkLabel: announcement?.linkLabel ?? "",
    startsAt: announcement
      ? Date.parse(announcement.startsAt)
      : Math.floor(Date.now() / MINUTE) * MINUTE,
    endsAt: announcement?.endsAt ? Date.parse(announcement.endsAt) : null,
  };
}

export function toAnnouncementRow(draft: AnnouncementDraft): Omit<AnnouncementRow, "id"> {
  const link = normalizeUrl(draft.link);

  return {
    published: draft.published,
    text: draft.text.trim(),
    important: draft.important,
    link,
    link_label: link && draft.linkLabel.trim(),
    starts_at: new Date(draft.startsAt).toISOString(),
    ends_at: draft.endsAt === null ? null : new Date(draft.endsAt).toISOString(),
  };
}
