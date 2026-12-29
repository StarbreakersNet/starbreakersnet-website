import { useModal } from "naive-ui";
import { onBeforeUnmount, onMounted } from "vue";
import { onBeforeRouteLeave } from "vue-router";
import { useUserStore } from "@/stores/user";

/** Demande confirmation avant de quitter la page tant que `hasChanges` renvoie vrai */
export function useUnsavedChanges(hasChanges: () => boolean) {
  const modal = useModal();
  const user = useUserStore();

  function confirmLeave() {
    return new Promise<boolean>(resolve => {
      modal.create({
        preset: "dialog",
        type: "warning",
        title: "Quitter sans enregistrer ?",
        content: "Vos modifications seront perdues.",
        positiveText: "Quitter la page",
        negativeText: "Rester",
        onPositiveClick: () => resolve(true),
        onAfterLeave: () => resolve(false),
      });
    });
  }

  function handleBeforeUnload(event: BeforeUnloadEvent) {
    if (hasChanges()) {
      event.preventDefault();
    }
  }

  // Après une déconnexion, il n'y a plus rien à enregistrer
  onBeforeRouteLeave(() => !hasChanges() || !user.infos.connected || confirmLeave());

  onMounted(() => window.addEventListener("beforeunload", handleBeforeUnload));
  onBeforeUnmount(() => window.removeEventListener("beforeunload", handleBeforeUnload));
}
