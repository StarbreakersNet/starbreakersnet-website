import { onBeforeUnmount, onMounted } from "vue";
import { onBeforeRouteLeave } from "vue-router";
import { useConfirm } from "@/composables/useConfirm";
import { useUserStore } from "@/stores/user";

/** Demande confirmation avant de quitter la page tant que `hasChanges` renvoie vrai */
export function useUnsavedChanges(hasChanges: () => boolean) {
  const confirm = useConfirm();
  const user = useUserStore();

  function confirmLeave() {
    return confirm({
      title: "Quitter sans enregistrer ?",
      content: "Vos modifications seront perdues.",
      action: "Quitter la page",
      cancel: "Rester",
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
