<script lang="ts" setup>
import GlassPanel from "@/components/GlassPanel.vue";
import SFlex from "@/components/c/sFlex.vue";

// Conteneur de l'en-tête : des s-button `size="small"`, `quaternary` ou `secondary`, et du texte
</script>

<template>
  <glass-panel class="header-capsule" thickness="thin">
    <s-flex :size="3">
      <slot />
    </s-flex>
  </glass-panel>
</template>

<style lang="scss" scoped>
.header-capsule {
  padding: 0.1875rem;
  border-radius: 999px;
  font-weight: 700;
}
</style>
