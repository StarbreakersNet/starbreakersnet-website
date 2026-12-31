<script lang="ts" setup>
import { IconArrowLeft } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import BetaTag from "@/components/BetaTag.vue";
import HeaderCapsule from "@/components/HeaderCapsule.vue";
import MaintenanceButton from "@/components/MaintenanceButton.vue";
import TimeClock from "@/components/TimeClock.vue";
import UserMenu from "@/components/UserMenu.vue";
import SButton from "@/components/c/sButton.vue";

const route = useRoute();
const router = useRouter();
const themeVars = useThemeVars();

const layout = computed(() => route.meta.layout ?? "page");

function handleHomeClick() {
  router.push({ name: "home" });
}
</script>

<template>
  <header :class="layout" class="app-header">
    <transition name="fade-y">
      <header-capsule v-if="layout !== 'home'">
        <s-button quaternary size="small" @click="handleHomeClick()">
          <template #icon>
            <icon-arrow-left />
          </template>
          Accueil
        </s-button>
      </header-capsule>
    </transition>
    <header-capsule class="profile">
      <maintenance-button size="small" />
      <beta-tag class="beta" />
      <time-clock class="time" />
      <user-menu />
    </header-capsule>
  </header>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-header {
  position: fixed;
  top: 1.75rem;
  inset-inline: v-bind("themeVars.pageMargin");
  z-index: 100;
  display: flex;
  align-items: center;
  // Safari n'anime pas `inset-inline`
  transition:
    left 0.4s v-bind("themeVars.cubicBezierEaseInOut"),
    right 0.4s v-bind("themeVars.cubicBezierEaseInOut");
  pointer-events: none;

  > * {
    pointer-events: auto;
  }

  .profile {
    margin-left: auto;
  }

  .beta {
    margin-left: 0.5rem;
  }

  .time {
    padding: 0 0.5rem 0 1.0625rem;
  }

  .beta + .time {
    padding-left: 0.5rem;
  }

  // Aligné sur les colonnes de widgets
  &.wallpaper {
    inset-inline: max(1.75rem, (100vw - 82.5rem) / 2);

    @media (max-width: variables.$sn-tablet) {
      inset-inline: max(1.375rem, (100vw - 35rem) / 2);
    }
  }

  @media (max-width: variables.$sn-phone) {
    top: 1rem;
  }
}
</style>
