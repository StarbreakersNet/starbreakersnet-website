<script lang="ts" setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import HButton from "@/components/c/hButton.vue";
import { GLASS_BUTTON } from "@/models/GlassButton";
import { useUserStore } from "@/stores/user";

// Bouton de l'en-tête. Il flotte sur n'importe quel fond : verre sombre et texte blanc dans les deux
// thèmes, bouton principal (bordeaux) sur les pages claires.
const IMAGE_LAYOUTS = ["home", "wallpaper", "brand"];

const route = useRoute();
const user = useUserStore();

const isOnLightPage = computed(
  () =>
    user.settings.theme === "light" && !IMAGE_LAYOUTS.includes(String(route.meta.layout ?? "page"))
);
const look = computed(() =>
  isOnLightPage.value ? ({ type: "primary" } as const) : GLASS_BUTTON.thin
);
</script>

<template>
  <h-button class="header-capsule" v-bind="look">
    <template v-for="(_, name) in $slots" #[name]>
      <slot :name="name" />
    </template>
  </h-button>
</template>

<style lang="scss" scoped>
.header-capsule {
  backdrop-filter: blur(14px) saturate(1.3);
}
</style>
