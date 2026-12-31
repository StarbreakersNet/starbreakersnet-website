/** Ce que saisit un membre qui envoie un média */
export interface GalleryDraft {
  kind: "capture" | "clip";
  title: string;
  game: string;
  file: File | null;
  /** Adresse YouTube ou Twitch */
  link: string;
}
