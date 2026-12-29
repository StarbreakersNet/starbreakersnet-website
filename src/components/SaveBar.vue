<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import GlassPanel from "@/components/GlassPanel.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";

// Barre fixe en bas d'une page de formulaire, tant qu'il reste des modifications à enregistrer
const { show, saving = false } = defineProps<{
  show: boolean;
  saving?: boolean;
}>();

const emit = defineEmits<{
  canceled: [];
  saved: [];
}>();

const themeVars = useThemeVars();
</script>

<template>
  <transition name="save-bar">
    <glass-panel v-if="show" class="save-bar" role="status" thickness="thick">
      <s-flex>
        <span class="state">Modifications non enregistrées</span>
        <s-button :disabled="saving" secondary @click="emit('canceled')">Annuler</s-button>
        <s-button :loading="saving" type="primary" @click="emit('saved')">Enregistrer</s-button>
      </s-flex>
    </glass-panel>
  </transition>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.save-bar {
  position: fixed;
  right: v-bind("themeVars.pageMargin");
  bottom: 1.5rem;
  z-index: 30;
  padding: 0.5rem 0.5rem 0.5rem 1.625rem;
  border-radius: 2.125rem;
  font-weight: 600;
  box-shadow: v-bind("themeVars.boxShadow2");

  .state {
    margin-right: 0.625rem;
  }

  @media (max-width: variables.$sn-phone) {
    right: 0.75rem;
    bottom: 0.75rem;
    left: 0.75rem;
    padding-left: 1.25rem;

    .n-button {
      padding: 0 1rem;
    }

    .state {
      flex: 1;
      margin: 0;
      font-size: 0.9375rem;
      line-height: 1.25;
    }
  }
}

.save-bar-enter-active,
.save-bar-leave-active {
  transition:
    opacity 0.4s v-bind("themeVars.cubicBezierEaseOut"),
    translate 0.5s v-bind("themeVars.cubicBezierEaseOut");

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

.save-bar-enter-from,
.save-bar-leave-to {
  opacity: 0;
  translate: 0 3.75rem;
}
</style>
