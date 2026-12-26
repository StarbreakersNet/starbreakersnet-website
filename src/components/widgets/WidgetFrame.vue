<script lang="ts" setup>
import { IconAdjustmentsHorizontal, IconMinus } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import GlassPanel from "@/components/GlassPanel.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import { GLASS_BUTTON } from "@/models/GlassButton";

// Cadre commun des widgets : verre Liquid Glass et, en mode édition, boutons Supprimer et Réglages.

const { editing = false } = defineProps<{
  editing?: boolean;
}>();

const emit = defineEmits<{
  remove: [];
  configure: [];
}>();

const themeVars = useThemeVars();
</script>

<template>
  <article :class="{ editing: editing }" class="widget">
    <glass-panel class="glass" thickness="medium">
      <s-card :bordered="false" class="card" content-class="content" content-style="padding: 0">
        <slot />
      </s-card>
    </glass-panel>
    <transition name="pop">
      <s-button
        v-if="editing"
        :text-color="themeVars.brandInkColor"
        circle
        class="remove no-drag"
        color="#f1e6e3"
        size="tiny"
        @click="emit('remove')">
        <icon-minus />
      </s-button>
    </transition>
    <transition name="pop">
      <s-button
        v-if="editing"
        circle
        class="configure no-drag"
        size="small"
        v-bind="GLASS_BUTTON"
        @click="emit('configure')">
        <icon-adjustments-horizontal />
      </s-button>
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

  .glass {
    height: 100%;
    isolation: isolate;
    border-radius: v-bind("themeVars.borderRadiusLarge");
  }

  .card {
    height: 100%;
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
