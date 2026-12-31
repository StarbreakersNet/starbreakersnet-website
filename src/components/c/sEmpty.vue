<script setup lang="ts">
import { NEmpty, type EmptyProps, useThemeVars } from "naive-ui";
import LogoScene from "@/components/LogoScene.vue";
import type { LogoAnimation } from "@/types/LogoMotion";
import { drawTwinkle } from "@/utils/logoScreens";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ EmptyProps>();

const themeVars = useThemeVars();

const TWINKLE: LogoAnimation = {
  scene: drawTwinkle(),
  duration: 8,
  viewBox: "-440 -360 880 880",
};
</script>

<template>
  <n-empty class="s-empty" v-bind="$attrs">
    <template #icon>
      <logo-scene :animation="TWINKLE" class="twinkle" />
    </template>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-empty>
</template>

<style lang="scss" scoped>
.s-empty .twinkle {
  --scene-accent: v-bind("themeVars.primaryColor");
}
</style>
