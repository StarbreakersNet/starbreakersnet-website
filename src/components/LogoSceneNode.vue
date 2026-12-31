<script lang="ts" setup>
import { computed, onMounted, useId, useTemplateRef } from "vue";
import {
  LOGO_STAR,
  RING_BOTTOM_LINE,
  RING_LINES,
  RING_LINES_OFFSET,
  RING_TOP_LINE,
} from "@/models/LogoShape";
import type { LogoAnimation, SceneNode } from "@/types/LogoMotion";
import { animateTracks, animateTransformRotate } from "@/utils/logoMotion";

defineOptions({ name: "LogoSceneNode" });

const { node, animation } = defineProps<{
  node: SceneNode;
  animation: LogoAnimation;
}>();

const STAR_SIZE = 1024;
const ICON_SIZE = 24;
/** Largeur du tracé de l'anneau dans `LogoShape`, et dans le logo */
const LINES_SIZE = 775;
const RING_SIZE = 755;
const HALVES = {
  1: "M-1732 1000 1732-1000 732-2732-2732-732Z",
  2: "M-1732 1000 1732-1000 2732 732-732 2732Z",
};

function getCutout(size: number) {
  const star = LOGO_STAR.replace(
    /-?\d+(\.\d+)?/g,
    value => ` ${(Number(value) * size) / STAR_SIZE}`
  );

  return `M-1720 -1720H1720V1720H-1720Z${star}`;
}

const clipId = useId();

const movingRef = useTemplateRef<SVGGElement>("movingRef");
const maskRef = useTemplateRef<SVGGeometryElement>("maskRef");

const mask = computed(() => (node.shape === "group" ? node.mask : undefined));
const maskTracks = computed(() =>
  mask.value && "tracks" in mask.value ? mask.value.tracks : undefined
);

onMounted(() => {
  if (movingRef.value && node.tracks) {
    animateTracks(movingRef.value, node.tracks, animation);
  }

  if (maskRef.value && maskTracks.value) {
    animateTracks(maskRef.value, maskTracks.value, animation);
  }

  if (maskRef.value && mask.value?.shape === "cutout") {
    animateTransformRotate(maskRef.value, mask.value.ringRotate, animation);
  }
});
</script>

<template>
  <g :opacity="node.opacity" :transform="node.at && `translate(${node.at.join(' ')})`">
    <g ref="movingRef" class="moving">
      <template v-if="node.shape === 'group'">
        <clipPath v-if="mask" :id="clipId">
          <path
            v-if="mask.shape === 'cutout'"
            ref="maskRef"
            :d="getCutout(mask.size)"
            :style="{ translate: mask.at?.map(value => `${value}px`).join(' ') }"
            class="moving"
            clip-rule="evenodd" />
          <path v-else-if="mask.shape === 'half'" :d="HALVES[mask.side]" />
          <circle
            v-else-if="mask.shape === 'circle'"
            ref="maskRef"
            :r="mask.size / 2"
            class="moving" />
          <rect
            v-else
            ref="maskRef"
            :height="mask.height"
            :width="mask.width"
            :x="mask.x"
            :y="mask.y"
            class="moving" />
        </clipPath>
        <g
          :clip-path="mask && `url(#${clipId})`"
          :transform="node.scale ? `scale(${node.scale})` : undefined">
          <logo-scene-node
            v-for="(child, index) in node.children"
            :key="index"
            :animation="animation"
            :node="child" />
        </g>
      </template>
      <path
        v-else-if="node.shape === 'star'"
        :class="node.color ?? 'accent'"
        :d="LOGO_STAR"
        :transform="`rotate(${node.turn ?? 0}) scale(${node.size / STAR_SIZE})`" />
      <g v-else-if="node.shape === 'ring'" :transform="`scale(${RING_SIZE / LINES_SIZE})`">
        <path :d="RING_LINES" :transform="RING_LINES_OFFSET" class="accent" />
      </g>
      <g v-else-if="node.shape === 'trail'" :transform="`scale(${RING_SIZE / LINES_SIZE})`">
        <path
          :d="node.side === 1 ? RING_TOP_LINE : RING_BOTTOM_LINE"
          :transform="RING_LINES_OFFSET"
          class="accent" />
      </g>
      <circle v-else-if="node.shape === 'circle'" :class="node.color" :r="node.size / 2" />
      <rect
        v-else-if="node.shape === 'rect'"
        :class="node.color"
        :height="node.height"
        :rx="node.radius"
        :width="node.width"
        :x="-node.width / 2"
        :y="-node.height / 2" />
      <text
        v-else-if="node.shape === 'text'"
        :class="['text', node.color]"
        :font-size="node.size"
        :text-anchor="node.anchor ?? 'middle'">
        {{ node.text }}
      </text>
      <g
        v-else
        :transform="`scale(${node.size / ICON_SIZE}) translate(${-ICON_SIZE / 2} ${-ICON_SIZE / 2})`"
        class="icon"
        :class="node.color ?? 'white'">
        <component :is="node.icon" stroke-width="1.7" />
      </g>
    </g>
  </g>
</template>

<style lang="scss" scoped>
.moving {
  transform-origin: 0 0;
  fill: currentColor;
}

.accent {
  color: var(--scene-accent);
}

.primary {
  color: var(--scene-primary);
}

.deep {
  color: var(--scene-deep);
}

.white {
  color: #fff;
}

.game {
  color: #2c3282;
}

.camera {
  color: #0b5563;
}

.text {
  font-weight: 800;
  letter-spacing: -0.02em;
}
</style>
