<script lang="ts" setup>
import { useThemeVars } from "naive-ui";

// Le fond des pages de texte du site, posé sinon sur le body : pour en montrer une dans le back office
const themeVars = useThemeVars();
</script>

<template>
  <div class="page-backdrop">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
.page-backdrop {
  min-height: 100svh;
  background: v-bind("themeVars.pageColor");
  color: v-bind("themeVars.textColor2");
}
</style>
