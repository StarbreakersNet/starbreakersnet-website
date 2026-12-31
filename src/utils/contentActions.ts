import {
  IconArrowDown,
  IconArrowUp,
  IconEye,
  IconEyeOff,
  IconPencil,
  IconTrash,
} from "@tabler/icons-vue";
import type { DropdownOption } from "naive-ui";
import { renderIcon } from "@/utils/icons";

interface ContentState {
  published: boolean;
  removable: boolean;
  /** Actions propres à ce contenu */
  extra?: DropdownOption[];
  /** Ne peut pas monter. Absent, comme `last`, si l'ordre ne se choisit pas */
  first?: boolean;
  /** Ne peut pas descendre */
  last?: boolean;
}

/** Menu d'une ligne de contenu (diapo, app, annonce, événement) : modifier, publier, déplacer, supprimer */
export function getContentActions({
  published,
  removable,
  extra = [],
  first,
  last,
}: ContentState): DropdownOption[] {
  return [
    { key: "edit", label: "Modifier", icon: () => renderIcon(IconPencil) },
    {
      key: "publish",
      label: published ? "Masquer" : "Mettre en ligne",
      icon: () => renderIcon(published ? IconEyeOff : IconEye),
    },
    ...extra,
    ...(first === undefined
      ? []
      : [
          { key: "up", label: "Monter", icon: () => renderIcon(IconArrowUp), disabled: first },
          {
            key: "down",
            label: "Descendre",
            icon: () => renderIcon(IconArrowDown),
            disabled: last,
          },
        ]),
    ...(removable
      ? [
          { key: "divider", type: "divider" },
          { key: "remove", label: "Supprimer", icon: () => renderIcon(IconTrash) },
        ]
      : []),
  ];
}
