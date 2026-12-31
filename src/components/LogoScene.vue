<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { onMounted, useTemplateRef, watch } from "vue";
import LogoSceneNode from "@/components/LogoSceneNode.vue";
import { useInView } from "@/composables/useInView";
import { useMediaQuery } from "@/composables/useMediaQuery";
import type { LogoAnimation } from "@/types/LogoMotion";

// Joue une animation du logo en boucle, seulement tant qu'elle est à l'écran
const { animation } = defineProps<{
  animation: LogoAnimation;
}>();

const themeVars = useThemeVars();

const sceneRef = useTemplateRef<SVGSVGElement>("sceneRef");

const isInView = useInView(sceneRef);
const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

function getMotions() {
  return sceneRef.value?.getAnimations({ subtree: true }) ?? [];
}

function showPoster() {
  const { duration, lead = 0, hold = 0, poster = hold ? duration : 0 } = animation;

  for (const motion of getMotions()) {
    motion.pause();
    motion.currentTime = (lead + poster) * 1000;
  }
}

function updatePlayback() {
  if (prefersReducedMotion.value) {
    showPoster();
  } else {
    for (const motion of getMotions()) {
      if (isInView.value) {
        motion.play();
      } else {
        motion.pause();
      }
    }
  }
}

watch([isInView, prefersReducedMotion], updatePlayback);

onMounted(updatePlayback);
</script>

<template>
  <svg ref="sceneRef" :viewBox="animation.viewBox ?? '-600 -600 1200 1200'" class="logo-scene">
    <logo-scene-node :animation="animation" :node="animation.scene" />
  </svg>
</template>

<style lang="scss" scoped>
.logo-scene {
  --scene-accent: v-bind("themeVars.brandAccentColor");
  --scene-primary: v-bind("themeVars.brandPrimaryColor");
  --scene-deep: v-bind("themeVars.brandDeepColor");

  display: block;
  width: 100%;
}
</style>
