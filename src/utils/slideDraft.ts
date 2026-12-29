import type { SlideAction, SlideItem } from "@/models/SlideItem";
import type { AdminSlide } from "@/types/AdminSlide";
import type { IconDrawing } from "@/types/IconDrawing";
import type { SlideDraft } from "@/types/SlideDraft";
import type { SlideLayout } from "@/types/SlideLayout";
import { getPanelColor } from "@/utils/slideColors";
import { normalizeUrl } from "@/utils/url";

// Alignés avec les contraintes de la table slides (supabase/migrations)
export const SLIDE_TITLE_MAX = 60;
export const SLIDE_DESCRIPTION_MAX = 300;
export const SLIDE_ACTIONS_MAX = 2;
export const SLIDE_ACTION_LABEL_MAX = 40;

const DEFAULT_COLOR = "#4a2323";

const DEFAULT_ICON: IconDrawing = {
  name: "external-link",
  filled: false,
  paths: [
    { d: "M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6" },
    { d: "M11 13l9 -9" },
    { d: "M15 4h5v5" },
  ],
};

export function createSlideAction(): SlideAction {
  return { label: "", link: "", primary: false, icon: DEFAULT_ICON };
}

export function createSlideDraft(slide?: AdminSlide): SlideDraft {
  return {
    published: slide?.published ?? false,
    title: slide?.title ?? "",
    description: slide?.description ?? "",
    layout: slide?.layout ?? "left",
    color: slide?.color ?? DEFAULT_COLOR,
    video: { src: slide?.videoSrc ?? null, file: null },
    subject: { src: slide?.subjectSrc ?? null, file: null },
    actions: slide?.actions.map(action => ({ ...action })) ?? [],
  };
}

export function canHaveSubject(layout: SlideLayout) {
  return layout === "left" || layout === "right";
}

/** La diapo telle que l'accueil la montrera */
export function toDraftSlide(draft: SlideDraft, slide?: AdminSlide): SlideItem {
  return {
    id: slide?.id ?? "draft",
    title: draft.title.trim(),
    description: draft.description.trim(),
    layout: draft.layout,
    color: slide?.brand ? slide.color : getPanelColor(draft.color.toLowerCase()),
    videoSrc: draft.video.src,
    subjectSrc: canHaveSubject(draft.layout) ? draft.subject.src : null,
    brand: slide?.brand ?? false,
    actions: draft.actions.map((action, index) => ({
      ...action,
      label: action.label.trim(),
      link: normalizeUrl(action.link) ?? "",
      primary: index === 0,
    })),
  };
}
