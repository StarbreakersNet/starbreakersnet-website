import type { Icon } from "@tabler/icons-vue";
import { NIcon } from "naive-ui";
import { h } from "vue";

// Pour les endroits où Naive UI attend une fonction de rendu, pas un composant
export function renderIcon(icon: Icon) {
  return h(NIcon, null, () => h(icon));
}
