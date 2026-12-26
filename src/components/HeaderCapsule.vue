<script lang="ts" setup>
import GlassPanel from "@/components/GlassPanel.vue";

// Conteneur de l'en-tête : des s-button `size="small"`, `quaternary` ou `secondary`, et du texte
</script>

<template>
  <glass-panel class="header-capsule" thickness="thin">
    <slot />
  </glass-panel>
</template>

<style lang="scss" scoped>
.header-capsule {
  display: flex;
  gap: 0.1875rem;
  align-items: center;
  padding: 0.1875rem;
  border-radius: 999px;
  font-weight: 700;
}
</style>
