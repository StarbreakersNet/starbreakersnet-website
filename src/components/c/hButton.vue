<script setup lang="ts">
import { NButton, type ButtonProps, type ButtonSlots, type PopoverPlacement } from "naive-ui";
import HTooltip from "@/components/c/hTooltip.vue";

interface Props extends /* @vue-ignore */ ButtonProps {
  /** Bouton discret : du texte souligné, pour une action rare */
  link?: boolean;
  /** Texte de l'infobulle, sans infobulle si vide */
  tooltip?: string;
  tooltipPosition?: PopoverPlacement;
  /** Fait du bouton un lien `<a>` */
  href?: string;
  /** Cible du lien (`_blank`…) */
  target?: string;
  disabled?: boolean;
  nativeFocusBehavior?: boolean;
}

defineOptions({ inheritAttrs: false });

// nativeFocusBehavior : sinon Naive UI force le focus au clic sous Safari, et le contour prévu pour le
// clavier resterait affiché après un clic à la souris
const {
  link = false,
  tooltip = "",
  tooltipPosition = "top",
  href,
  target,
  disabled = undefined,
  nativeFocusBehavior = true,
} = defineProps<Props>();

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

defineSlots<ButtonSlots>();

function handleClick(event: MouseEvent) {
  // Un lien navigue de lui-même : pas d'événement click à remonter
  if (!href) {
    emit("click", event);
  }
}
</script>

<template>
  <h-tooltip v-if="tooltip" :placement="tooltipPosition">
    <template #trigger>
      <n-button
        :class="{ 'h-button--link': link }"
        :disabled="disabled"
        :href="disabled ? undefined : href"
        :native-focus-behavior="nativeFocusBehavior"
        :tag="href ? 'a' : undefined"
        :target="target"
        :text="link || undefined"
        v-bind="$attrs"
        @click="handleClick($event)">
        <template v-for="(_, name) in $slots" #[name]="slotProps">
          <slot :name="name as keyof ButtonSlots" v-bind="slotProps ?? {}" />
        </template>
      </n-button>
    </template>
    {{ tooltip }}
  </h-tooltip>
  <n-button
    v-else
    :class="{ 'h-button--link': link }"
    :disabled="disabled"
    :href="disabled ? undefined : href"
    :native-focus-behavior="nativeFocusBehavior"
    :tag="href ? 'a' : undefined"
    :target="target"
    :text="link || undefined"
    v-bind="$attrs"
    @click="handleClick($event)">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name as keyof ButtonSlots" v-bind="slotProps ?? {}" />
    </template>
  </n-button>
</template>
