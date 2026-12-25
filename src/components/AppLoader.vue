<script lang="ts" setup>
import AppRing from "@/components/AppRing.vue";
import { LOGO_STAR, LOGO_STAR_VIEW_BOX } from "@/models/LogoShape";
</script>

<template>
  <div class="app-loader">
    <app-ring class="ring" loading>
      <svg :viewBox="LOGO_STAR_VIEW_BOX" class="star">
        <path :d="LOGO_STAR" />
      </svg>
    </app-ring>
  </div>
</template>

<style lang="scss" scoped>
.app-loader {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;

  .ring {
    --ring-color: var(--primary-color);
  }

  .star {
    width: 1.6em;
    fill: var(--primary-color);
  }
}
</style>
