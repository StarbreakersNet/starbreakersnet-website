<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { onMounted, useTemplateRef, watch } from "vue";
import LogoSceneNode from "@/components/LogoSceneNode.vue";
import { useInView } from "@/composables/useInView";
import { useMediaQuery } from "@/composables/useMediaQuery";
import type { LogoAnimation } from "@/types/LogoMotion";

// Pour changer d'animation, changer aussi la `key`
const { animation, start = 0 } = defineProps<{
  animation: LogoAnimation;
  /** En secondes */
  start?: number;
}>();

const emit = defineEmits<{
  finished: [];
}>();

const themeVars = useThemeVars();

const sceneRef = useTemplateRef<SVGSVGElement>("sceneRef");

const isInView = useInView(sceneRef);
const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

function getMotions() {
  return sceneRef.value?.getAnimations({ subtree: true }) ?? [];
}

function showPoster() {
  const { duration, lead = 0, hold = 0, once = false } = animation;
  const { poster = hold || once ? duration : 0 } = animation;

  for (const motion of getMotions()) {
    motion.pause();
    motion.currentTime = (lead + poster) * 1000;
  }

  if (once) {
    emit("finished");
  }
}

function updatePlayback() {
  if (prefersReducedMotion.value) {
    showPoster();
  } else {
    for (const motion of getMotions()) {
      // Rejouer une animation finie la ferait repartir du début
      if (isInView.value && motion.playState !== "finished") {
        motion.play();
      } else {
        motion.pause();
      }
    }
  }
}

function getAngle() {
  const rotations = [...(sceneRef.value?.querySelectorAll(".moving") ?? [])].map(
    element => getComputedStyle(element).rotate
  );

  return Number.parseFloat(rotations.find(rotation => rotation !== "none") ?? "0");
}

watch([isInView, prefersReducedMotion], updatePlayback);

onMounted(() => {
  const motions = getMotions();
  const motion = motions[0];

  if (start) {
    for (const started of motions) {
      started.currentTime = start * 1000;
    }
  }

  if (motion && animation.once) {
    motion.onfinish = () => emit("finished");
  }

  updatePlayback();
});

defineExpose({ getAngle });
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
