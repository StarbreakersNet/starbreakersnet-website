<script lang="ts" setup>
import { IconAdjustmentsHorizontal, IconMinus } from "@tabler/icons-vue";
import HButton from "@/components/c/hButton.vue";

// Cadre commun des widgets : verre Liquid Glass et, en mode édition, boutons Supprimer et Réglages.

const { label, editing = false } = defineProps<{
  label: string;
  editing?: boolean;
}>();

const emit = defineEmits<{
  remove: [];
  configure: [];
}>();
</script>

<template>
  <article :aria-label="label" :class="{ editing: editing }" class="widget liquid-glass">
    <div class="content">
      <slot />
    </div>
    <transition name="pop">
      <h-button
        v-if="editing"
        :aria-label="`Supprimer le widget ${label}`"
        :bordered="false"
        circle
        class="remove no-drag"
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
        :bordered="false"
        @click="emit('configure')">
        <icon-adjustments-horizontal />
      </h-button>
    </transition>
  </article>
</template>

<style lang="scss" scoped>
.widget {
  width: 100%;
  height: 100%;
  transition:
    scale 0.4s var(--cubic-bezier-ease-in-out),
    box-shadow 0.4s var(--cubic-bezier-ease-in-out);

  // Conteneur de référence des tailles en cqh des widgets (le contenu suit la taille du cadre)
  .content {
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: inherit;
    container-type: size;
  }

  &.editing {
    scale: var(--editing-scale, 0.955);
    cursor: grab;

    // Contenu inerte pendant l'édition : un clic déplace le widget au lieu d'ouvrir un lien
    .content {
      pointer-events: none;
      user-select: none;
    }

    &:active {
      cursor: grabbing;
    }
  }
}

.widget .remove,
.widget .configure {
  --n-color: rgb(20 6 8 / 0.72);
  --n-color-hover: rgb(20 6 8 / 0.86);
  --n-color-focus: rgb(20 6 8 / 0.86);
  --n-color-pressed: rgb(20 6 8);
  --n-text-color: #fff;
  --n-text-color-hover: #fff;
  --n-text-color-focus: #fff;
  --n-text-color-pressed: #fff;
  --n-width: 44px;
  --n-height: 44px;
}

.widget .remove {
  --n-color: #fff;
  --n-color-hover: #f1e6e3;
  --n-color-focus: #f1e6e3;
  --n-color-pressed: #e0d2ce;
  --n-text-color: var(--brand-ink-color);
  --n-text-color-hover: var(--brand-ink-color);
  --n-text-color-focus: var(--brand-ink-color);
  --n-text-color-pressed: var(--brand-ink-color);
  --n-width: 34px;
  --n-height: 34px;

  position: absolute;
  top: -10px;
  left: -10px;
  z-index: 1;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.35);
  font-size: 1rem;

  // Surface de clic de 46 px
  &::after {
    content: "";
    position: absolute;
    inset: -6px;
  }
}

.configure {
  position: absolute;
  right: 12px;
  bottom: 12px;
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
