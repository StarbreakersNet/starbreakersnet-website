<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { shallowRef, watch } from "vue";
import LogoScene from "@/components/LogoScene.vue";
import type { LogoAnimation } from "@/types/LogoMotion";
import { drawSuccessBurst } from "@/utils/logoScreens";

// Des éclats partent de ce qui est entouré, chaque fois que `count` augmente
const { count } = defineProps<{
  count: number;
}>();

const BURST: LogoAnimation = {
  scene: drawSuccessBurst(),
  duration: 0.9,
  once: true,
  viewBox: "-640 -320 1280 640",
};

const themeVars = useThemeVars();

const isBursting = shallowRef(false);

watch(
  () => count,
  (next, previous) => {
    isBursting.value = next > previous;
  }
);
</script>

<template>
  <div class="success-burst">
    <slot />
    <logo-scene
      v-if="isBursting"
      :key="count"
      :animation="BURST"
      class="burst"
      @finished="isBursting = false" />
  </div>
</template>

<style lang="scss" scoped>
.success-burst {
  position: relative;

  .burst {
    --scene-accent: v-bind("themeVars.primaryColor");

    position: absolute;
    top: 50%;
    left: 50%;
    z-index: 1;
    width: min(24rem, 120%);
    overflow: visible;
    pointer-events: none;
    translate: -50% -50%;
  }
}
</style>
