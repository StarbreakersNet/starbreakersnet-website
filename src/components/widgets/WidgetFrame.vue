<script lang="ts" setup>
import { IconAdjustmentsHorizontal, IconMinus } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import HButton from "@/components/c/hButton.vue";
import HCard from "@/components/c/hCard.vue";
import { GLASS_BUTTON } from "@/models/GlassButton";

// Cadre commun des widgets : verre Liquid Glass et, en mode édition, boutons Supprimer et Réglages.

const { label, editing = false } = defineProps<{
  label: string;
  editing?: boolean;
}>();

const emit = defineEmits<{
  remove: [];
  configure: [];
}>();

const themeVars = useThemeVars();
</script>

<template>
  <article :aria-label="label" :class="{ editing: editing }" class="widget">
    <h-card
      :bordered="false"
      class="liquid-glass"
      content-class="content"
      content-style="padding: 0">
      <slot />
    </h-card>
    <transition name="pop">
      <h-button
        v-if="editing"
        :aria-label="`Supprimer le widget ${label}`"
        :text-color="themeVars.brandInkColor"
        circle
        class="remove no-drag"
        color="#f1e6e3"
        size="tiny"
        @click="emit('remove')">
        <icon-minus />
      </h-button>
    </transition>
    <transition name="pop">
      <h-button
        v-if="editing"
        :aria-label="`Régler le widget ${label}`"
        circle
        class="configure no-drag"
        size="small"
        v-bind="GLASS_BUTTON"
        @click="emit('configure')">
        <icon-adjustments-horizontal />
      </h-button>
    </transition>
  </article>
</template>

<style lang="scss" scoped>
.widget {
  position: relative;
  width: 100%;
  height: 100%;
  transition:
    scale 0.4s v-bind("themeVars.cubicBezierEaseInOut"),
    box-shadow 0.4s v-bind("themeVars.cubicBezierEaseInOut");

  // Conteneur de référence des tailles en cqh des widgets (le contenu suit la taille du cadre)
  :deep(.content) {
    overflow: hidden;
    border-radius: inherit;
    container-type: size;
  }

  // Pas de backdrop-filter ici : chaque élément flouté coûte une passe de rendu à chaque image, et le fond
  // est un dégradé que le flou ne changerait presque pas
  .liquid-glass {
    height: 100%;
    isolation: isolate;
    box-shadow: v-bind("themeVars.boxShadowGlass");

    @media (prefers-reduced-transparency: reduce) {
      background: v-bind("themeVars.popoverColor");
    }

    @media (prefers-contrast: more) {
      outline: 1.5px solid v-bind("themeVars.borderColor");
    }
  }

  &.editing {
    scale: var(--editing-scale, 0.955);
    cursor: grab;

    // Contenu inerte pendant l'édition : un clic déplace le widget au lieu d'ouvrir un lien
    :deep(.content) {
      pointer-events: none;
      user-select: none;
    }

    &:active {
      cursor: grabbing;
    }
  }
}

.remove {
  position: absolute;
  top: -0.625rem;
  left: -0.625rem;
  z-index: 1;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.35);

  // Surface de clic de 46 px
  &::after {
    content: "";
    position: absolute;
    inset: -0.375rem;
  }
}

.configure {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  z-index: 1;
}

.pop-enter-active,
.pop-leave-active {
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.pop-enter-from,
.pop-leave-to {
  transform: scale(0.5);
  opacity: 0;
}
</style>
