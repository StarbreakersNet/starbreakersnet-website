import { IconArrowDown, IconArrowUp, IconEye, IconEyeOff } from "@tabler/icons-vue";
import type { DropdownOption } from "naive-ui";
import { renderIcon } from "@/utils/icons";

interface ContentState {
  published: boolean;
  /** Ne peut pas monter */
  first: boolean;
  /** Ne peut pas descendre */
  last: boolean;
}

/** Menu d'une ligne de contenu (diapo, app) : publier, déplacer */
export function getContentActions({ published, first, last }: ContentState): DropdownOption[] {
  return [
    {
      key: "publish",
      label: published ? "Masquer" : "Mettre en ligne",
      icon: () => renderIcon(published ? IconEyeOff : IconEye),
    },
    { key: "up", label: "Monter", icon: () => renderIcon(IconArrowUp), disabled: first },
    { key: "down", label: "Descendre", icon: () => renderIcon(IconArrowDown), disabled: last },
  ];
}
