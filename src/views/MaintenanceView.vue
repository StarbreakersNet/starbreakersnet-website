<script setup lang="ts">
import { IconTool } from "@tabler/icons-vue";
import BrandPage from "@/components/BrandPage.vue";
</script>

<template>
  <brand-page
    description="On bricole un peu, le site revient très vite."
    loading
    title="Site en maintenance">
    <template #ring>
      <icon-tool />
    </template>
  </brand-page>
</template>
