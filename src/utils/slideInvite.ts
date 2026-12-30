import type { SlideItem } from "@/models/SlideItem";

/** Le premier bouton de la diapo Starbreakers mène à l'invitation Discord des réglages du site */
export function withInvite<T extends SlideItem>(slide: T, link: string): T {
  if (!slide.brand) {
    return slide;
  }

  return {
    ...slide,
    actions: slide.actions.map((action, index) => (index === 0 ? { ...action, link } : action)),
  };
}
