<script lang="ts" setup>
import type { AppItem } from "@/models/AppItem";

// Icône provisoire d'une app : un cadre pointillé, un carré et son initiale, sur trois niveaux que
// AppTile décale pour donner la perspective
const { app } = defineProps<{
  app: AppItem;
}>();

const FRAME =
  "M4.3 1.7a2.6 2.6 0 0 0-2.6 2.6M19.7 1.7a2.6 2.6 0 0 1 2.6 2.6M22.3 19.7a2.6 2.6 0 0 1-2.6 2.6M4.3 22.3a2.6 2.6 0 0 1-2.6-2.6M8.5 1.7h1.4M8.5 22.3h1.4M1.7 8.5v1.4M22.3 8.5v1.4M14.1 1.7h1.4M14.1 22.3h1.4M1.7 14.1v1.4M22.3 14.1v1.4";
const SQUARE =
  "M12 3.9c6.48 0 8.1 1.62 8.1 8.1s-1.62 8.1-8.1 8.1S3.9 18.48 3.9 12 5.52 3.9 12 3.9z";
</script>

<template>
  <span :style="{ '--app-color': app.color }" aria-hidden="true" class="app-icon">
    <svg class="level level-1" viewBox="0 0 24 24"><path :d="FRAME" /></svg>
    <svg class="level level-2" viewBox="0 0 24 24"><path :d="SQUARE" /></svg>
    <svg class="level level-3" viewBox="0 0 24 24">
      <text text-anchor="middle" x="12" y="16.1">{{ app.initial }}</text>
    </svg>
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

  .level-1 {
    fill: none;
    stroke: rgb(255 255 255 / 0.5);
    stroke-width: 2;
    stroke-linecap: round;
  }

  .level-2 {
    fill: #fff;
  }

  .level-3 {
    fill: var(--app-color);
    font-size: 11.5px;
    font-weight: 800;
  }
}
</style>
