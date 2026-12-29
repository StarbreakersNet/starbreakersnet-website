import type { SlideAction, SlideItem } from "@/models/SlideItem";
import type { AdminSlide } from "@/types/AdminSlide";
import type { SlideLayout } from "@/types/SlideLayout";

/** Une ligne de la table `slides`, telle que l'API la renvoie */
export interface SlideRow {
  id: string;
  published: boolean;
  brand: boolean;
  title: string;
  description: string;
  layout: SlideLayout;
  color: string;
  video_src: string | null;
  subject_src: string | null;
  actions: SlideAction[];
}

export function toSlide(row: SlideRow): SlideItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    layout: row.layout,
    color: row.color,
    videoSrc: row.video_src,
    subjectSrc: row.subject_src,
    brand: row.brand,
    actions: row.actions,
  };
}

export function toAdminSlide(row: SlideRow): AdminSlide {
  return { ...toSlide(row), published: row.published };
}
