import type { ButtonProps } from "naive-ui";
import { BRAND } from "@/assets/themes/naive.common";
import { LIGHT_COLORS } from "@/assets/themes/naive.light";

/** Verre sombre et texte blanc, pour un bouton posé sur une image ou sur n'importe quel fond */
export const GLASS_BUTTON = {
  color: "rgba(20, 6, 8, 0.72)",
  textColor: "#fff",
} satisfies ButtonProps;

/** Bouton clair dans les deux thèmes, pour ressortir sur le verre d'un widget */
export const LIGHT_BUTTON = {
  color: LIGHT_COLORS.bodyColor,
  textColor: BRAND.brandInkColor,
} satisfies ButtonProps;
