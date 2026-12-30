import type { Announcement, AnnouncementState } from "@/types/Announcement";

export function getAnnouncementState(
  { published, startsAt, endsAt }: Announcement,
  now: Date
): AnnouncementState {
  if (!published) {
    return "draft";
  }
  if (endsAt && new Date(endsAt) <= now) {
    return "ended";
  }
  return new Date(startsAt) > now ? "scheduled" : "online";
}
