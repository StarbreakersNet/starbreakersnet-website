import type { SlideAction } from "@/models/SlideItem";
import type { MediaValue } from "@/types/MediaValue";
import type { SlideLayout } from "@/types/SlideLayout";

/** Une diapo en cours de modification */
export interface SlideDraft {
  published: boolean;
  title: string;
  description: string;
  layout: SlideLayout;
  color: string;
  video: MediaValue;
  subject: MediaValue;
  actions: SlideAction[];
}
