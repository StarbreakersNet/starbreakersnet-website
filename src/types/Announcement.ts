export interface Announcement {
  id: string;
  published: boolean;
  text: string;
  /** Passe devant les autres */
  important: boolean;
  link: string | null;
  linkLabel: string | null;
  startsAt: string;
  /** Absente si l'annonce reste jusqu'à ce qu'elle soit masquée */
  endsAt: string | null;
}

export type AnnouncementState = "draft" | "scheduled" | "online" | "ended";
