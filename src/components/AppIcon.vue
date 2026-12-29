<script lang="ts" setup>
import { computed } from "vue";
import SvgNodes from "@/components/SvgNodes.vue";
import type { AppItem } from "@/models/AppItem";
import { parseSvgIcon } from "@/utils/svgIcon";

// Chaque icône est découpée en trois niveaux au plus, qu'AppTile décale pour donner la
// perspective. Ses parties en currentColor prennent la couleur de l'app
const { app } = defineProps<{
  app: AppItem;
}>();

const drawing = computed(() => (app.icon ? parseSvgIcon(app.icon) : null));
</script>

<template>
  <span :style="{ color: app.color }" aria-hidden="true" class="app-icon">
    <!-- Deux svg distincts : passer de l'un à l'autre dans le même créerait les tracés en HTML -->
    <template v-for="level in 3" :key="level">
      <svg v-if="drawing" :class="`level-${level}`" :viewBox="drawing.viewBox" class="level">
        <svg-nodes :nodes="drawing.levels[level - 1]!" />
      </svg>
      <svg v-else :class="`level-${level}`" class="level" viewBox="0 0 64 64">
        <use v-if="app.icon === null" :href="`/apps/${app.id}.svg#level-${level}`" />
      </svg>
    </template>
  </span>
</template>

<style lang="scss" scoped>
.app-icon {
  position: relative;
  display: block;
  width: 1em;
  height: 1em;

  .level {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
}
</style>
