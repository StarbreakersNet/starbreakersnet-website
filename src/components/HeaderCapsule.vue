<script lang="ts" setup>
import { useThemeVars, NConfigProvider, type GlobalThemeOverrides } from "naive-ui";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { DARK_COLORS } from "@/assets/themes/naive.dark";
import { useUserStore } from "@/stores/user";

const themeVars = useThemeVars();

// Conteneur de l'en-tête : des s-button `size="small"`, `quaternary` ou `secondary`, et du texte.
// Il flotte sur n'importe quel fond : verre sombre, ou bordeaux sur les pages claires.
const IMAGE_LAYOUTS = ["home", "wallpaper", "brand"];

// Seuls les boutons prennent les couleurs du thème sombre : un menu ouvert d'ici garde celles du site
const BUTTONS: GlobalThemeOverrides = {
  Button: {
    fontSizeSmall: "1.0625rem",
    paddingSmall: "0 1.25rem",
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
  <n-config-provider
    :class="{ solid: isOnLightPage }"
    :theme-overrides="BUTTONS"
    class="header-capsule">
    <slot />
  </n-config-provider>
</template>

<style lang="scss" scoped>
.header-capsule {
  display: flex;
  gap: 0.1875rem;
  align-items: center;
  padding: 0.1875rem;
  border-radius: 999px;
  background: rgb(20 6 8 / 0.32);
  color: #fff;
  font-weight: 700;
  backdrop-filter: blur(14px) saturate(1.3);

  &.solid {
    background: v-bind("themeVars.brandPrimaryColor");
  }
}
</style>
