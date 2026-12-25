<script lang="ts" setup>
import { onMounted, ref, useTemplateRef } from "vue";
import { formatComputedColor } from "@/utils/colorFormat";

// Une couleur et sa valeur, lue dans la page : la charte montre toujours ce que le site utilise
const { color } = defineProps<{
  /** Valeur CSS, "var(--primary-color)" par exemple */
  color: string;
}>();

const sampleRef = useTemplateRef<HTMLElement>("sampleRef");

const value = ref("");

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
  gap: 10px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;

  .sample {
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 9px;
    box-shadow: inset 0 0 0 1px rgb(128 90 90 / 0.5);
  }
}
</style>
