import type { ButtonProps } from "naive-ui";

type GlassButton = Pick<ButtonProps, "color" | "textColor">;

/** Verre sombre et texte blanc, pour un bouton posé sur une image ou sur n'importe quel fond */
export const GLASS_BUTTON = {
  thin: { color: "rgba(20, 6, 8, 0.32)", textColor: "#fff" },
  thick: { color: "rgba(20, 6, 8, 0.72)", textColor: "#fff" },
} satisfies Record<string, GlassButton>;
