import { onBeforeUnmount, ref } from "vue";
import type { AppItem } from "@/models/AppItem";

// Assez long pour traverser le menu sans tout déclencher, plus court au clavier où viser est voulu
const POINTER_DELAY = 260;
const FOCUS_DELAY = 120;
const LEAVE_DELAY = 500;

export interface AimedApp {
  app: AppItem;
  source: "pointer" | "focus";
}

/** App visée dans le menu de l'accueil, dont la diapo remplace le carrousel */
export function useAimedApp() {
  const aimedApp = ref<AppItem>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  function schedule(app: AppItem | undefined, delay: number) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      aimedApp.value = app;
    }, delay);
  }

  function aim({ app, source }: AimedApp) {
    schedule(app, source === "pointer" ? POINTER_DELAY : FOCUS_DELAY);
  }

  function release() {
    schedule(undefined, LEAVE_DELAY);
  }

  /** Garde l'app affichée, le temps d'aller cliquer sur son bouton */
  function hold() {
    clearTimeout(timer);
  }

  onBeforeUnmount(hold);

  return { aimedApp, aim, release, hold };
}
