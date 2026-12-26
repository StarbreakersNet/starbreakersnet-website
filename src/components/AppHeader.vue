<script lang="ts" setup>
import { IconArrowLeft } from "@tabler/icons-vue";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import HeaderCapsule from "@/components/HeaderCapsule.vue";
import UserMenu from "@/components/UserMenu.vue";

const route = useRoute();
const router = useRouter();

const layout = computed(() => route.meta.layout ?? "page");

function handleHomeClick() {
  router.push({ name: "home" });
}
</script>

<template>
  <header class="app-header">
    <transition name="fade-y">
      <header-capsule v-if="layout !== 'home'" @click="handleHomeClick()">
        <template #icon>
          <icon-arrow-left />
        </template>
        Accueil
      </header-capsule>
    </transition>
    <user-menu class="profile" />
  </header>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.app-header {
  position: fixed;
  top: 28px;
  left: var(--layout-margin);
  right: var(--layout-margin);
  z-index: 100;
  display: flex;
  align-items: center;
  pointer-events: none;

  > * {
    pointer-events: auto;
  }

  .profile {
    margin-left: auto;
  }

  @media (max-width: variables.$sn-phone) {
    top: 16px;
  }
}
</style>
