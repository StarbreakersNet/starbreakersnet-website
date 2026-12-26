<script lang="ts" setup>
import type { GlobalThemeOverrides } from "naive-ui";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { DARK_COLORS } from "@/assets/themes/naive.dark";
import HConfigProvider from "@/components/c/hConfigProvider.vue";
import { useUserStore } from "@/stores/user";

// Conteneur de l'en-tête : des h-button `size="small"`, `quaternary` ou `secondary`, et du texte.
// Il flotte sur n'importe quel fond : verre sombre, ou bordeaux sur les pages claires.
const IMAGE_LAYOUTS = ["home", "wallpaper", "brand"];

// Seuls les boutons prennent les couleurs du thème sombre : un menu ouvert d'ici garde celles du site
const BUTTONS: GlobalThemeOverrides = {
  Button: {
    fontSizeSmall: "1.0625rem",
    paddingSmall: "0 20px",
    textColor: DARK_COLORS.textColor2,
    colorSecondary: DARK_COLORS.buttonColor2,
    colorSecondaryHover: DARK_COLORS.buttonColor2Hover,
    colorSecondaryPressed: DARK_COLORS.buttonColor2Pressed,
    colorQuaternaryHover: DARK_COLORS.buttonColor2,
    colorQuaternaryPressed: DARK_COLORS.buttonColor2Pressed,
  },
};

const route = useRoute();
const user = useUserStore();

const isOnLightPage = computed(
  () =>
    user.settings.theme === "light" && !IMAGE_LAYOUTS.includes(String(route.meta.layout ?? "page"))
);
</script>

<template>
  <h-config-provider
    :class="{ solid: isOnLightPage }"
    :theme-overrides="BUTTONS"
    class="header-capsule">
    <slot />
  </h-config-provider>
</template>

<style lang="scss" scoped>
.header-capsule {
  display: flex;
  gap: 3px;
  align-items: center;
  padding: 3px;
  border-radius: 999px;
  background: rgb(20 6 8 / 0.32);
  color: #fff;
  font-weight: 700;
  backdrop-filter: blur(14px) saturate(1.3);

  &.solid {
    background: var(--brand-primary-color);
  }
}
</style>
