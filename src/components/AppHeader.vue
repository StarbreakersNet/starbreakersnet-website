<script lang="ts" setup>
import { IconArrowLeft } from "@tabler/icons-vue";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import UserMenu from "@/components/UserMenu.vue";
import HButton from "@/components/c/hButton.vue";

const route = useRoute();
const router = useRouter();

const layout = computed(() => route.meta.layout ?? "page");

function handleHomeClick() {
  router.push({ name: "home" });
}
</script>

<template>
  <header :class="layout" class="app-header">
    <transition name="fade-y">
      <h-button v-if="layout !== 'home'" class="capsule back" @click="handleHomeClick()">
        <template #icon>
          <icon-arrow-left />
        </template>
        Accueil
      </h-button>
    </transition>
    <user-menu class="profile" />
  </header>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-header {
  --capsule-background: rgb(20 6 8 / 0.32);
  --capsule-background-hover: rgb(20 6 8 / 0.5);

  position: fixed;
  top: 28px;
  left: var(--page-margin);
  right: var(--page-margin);
  z-index: 100;
  display: flex;
  align-items: center;
  pointer-events: none;

  > * {
    pointer-events: auto;
  }

  &:is(.page, .wide, .split):where([data-theme="light"] *) {
    --capsule-background: var(--brand-primary-color);
    --capsule-background-hover: #7a0a0a;
  }

  .back {
    --n-padding: 0 22px 0 18px;
  }

  .profile {
    margin-left: auto;
  }

  @media (max-width: variables.$sn-phone) {
    top: 16px;
  }
}
</style>
