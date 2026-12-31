/** Une annonce en cours de modification */
export interface AnnouncementDraft {
  published: boolean;
  text: string;
  important: boolean;
  link: string;
  linkLabel: string;
  /** En millisecondes, comme l'attend s-date-picker */
  startsAt: number;
  endsAt: number | null;
}
