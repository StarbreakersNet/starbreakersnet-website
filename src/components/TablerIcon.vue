<script lang="ts" setup>
import type { IconDrawing } from "@/types/IconDrawing";

const { icon } = defineProps<{
  icon: IconDrawing;
}>();
</script>

<template>
  <svg
    :fill="icon.filled ? 'currentColor' : 'none'"
    :stroke="icon.filled ? 'none' : 'currentColor'"
    aria-hidden="true"
    class="tabler-icon"
    height="24"
    stroke-linecap="round"
    stroke-linejoin="round"
    stroke-width="2"
    viewBox="0 0 24 24"
    width="24">
    <path
      v-for="path in icon.paths"
      :key="path.d"
      :d="path.d"
      :fill="path.fill"
      :opacity="path.opacity"
      :stroke="path.stroke" />
  </svg>
</template>
