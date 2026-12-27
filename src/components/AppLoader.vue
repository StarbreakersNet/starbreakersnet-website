<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import AppRing from "@/components/AppRing.vue";
import { LOGO_STAR, LOGO_STAR_VIEW_BOX } from "@/models/LogoShape";

const themeVars = useThemeVars();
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
  background: v-bind("themeVars.brandDeepColor");

  .ring {
    --ring-color: v-bind("themeVars.brandAccentColor");
  }

  .star {
    width: 1.6em;
    fill: v-bind("themeVars.brandAccentColor");
  }
}
</style>
