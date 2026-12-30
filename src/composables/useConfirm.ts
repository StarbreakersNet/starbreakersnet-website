import { useModal } from "naive-ui";

interface ConfirmOptions {
  title: string;
  content: string;
  /** Texte du bouton qui confirme */
  action: string;
  cancel?: string;
  danger?: boolean;
}

/** Fenêtre de confirmation : la fonction renvoyée se résout à vrai si l'action est confirmée */
export function useConfirm() {
  const modal = useModal();

  return ({ title, content, action, cancel = "Annuler", danger = false }: ConfirmOptions) =>
    new Promise<boolean>(resolve => {
      modal.create({
        preset: "dialog",
        type: "warning",
        title,
        content,
        positiveText: action,
        positiveButtonProps: { type: danger ? "error" : "primary" },
        negativeText: cancel,
        onPositiveClick: () => resolve(true),
        onAfterLeave: () => resolve(false),
      });
    });
}
