<script lang="ts" setup>
import { computed, onMounted, ref, useTemplateRef } from "vue";
import type { ThemeType } from "@/types/User";
import { formatComputedColor } from "@/utils/colorFormat";
import { getThemeColors } from "@/utils/naiveTheme";

// Une couleur sur le fond de son thème, quel que soit celui du site
const { color, theme } = defineProps<{
  color: string;
  theme: ThemeType;
}>();

const sampleRef = useTemplateRef<HTMLElement>("sampleRef");

const value = ref("");

const background = computed(() => getThemeColors(theme).bodyColor);
const textColor = computed(() => getThemeColors(theme).textColor1);

onMounted(() => {
  if (sampleRef.value) {
    value.value = formatComputedColor(getComputedStyle(sampleRef.value).backgroundColor);
  }
});
</script>

<template>
  <span class="charter-swatch">
    <span ref="sampleRef" :style="{ backgroundColor: color }" class="sample" />
    {{ value }}
  </span>
</template>

<style lang="scss" scoped>
.charter-swatch {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 1rem 0.5rem 0.5rem;
  border-radius: 1.0625rem;
  background: v-bind(background);
  color: v-bind(textColor);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;

  .sample {
    flex: none;
    width: 1.625rem;
    height: 1.625rem;
    border-radius: 0.5625rem;
    box-shadow: inset 0 0 0 1px rgb(128 90 90 / 0.5);
  }
}
</style>
