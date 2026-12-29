<script lang="ts" setup>
import { computed } from "vue";
import { RouterView, useRoute, useRouter } from "vue-router";
import PageContainer from "@/components/PageContainer.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH1 from "@/components/c/sH1.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import { ADMIN_SECTIONS } from "@/models/AdminSection";
import { useUserStore } from "@/stores/user";

const route = useRoute();
const router = useRouter();
const user = useUserStore();

const sections = computed(() => ADMIN_SECTIONS.filter(({ permission }) => user.can(permission)));

// Les pages d'une section demandent toutes son droit
const currentSection = computed(
  () => sections.value.find(({ permission }) => permission === route.meta.permission)?.routeName
);

function openSection(name: string) {
  router.push({ name });
}

function scrollToTop() {
  window.scrollTo(0, 0);
}
</script>

<template>
  <page-container>
    <main class="admin-view">
      <s-flex :size="[24, 16]" class="head" justify="space-between" wrap>
        <s-h1 class="title">Administration</s-h1>
        <s-radio-group
          v-if="sections.length > 1"
          :value="currentSection"
          @update:value="openSection($event)">
          <s-radio-button
            v-for="section in sections"
            :key="section.routeName"
            :value="section.routeName">
            {{ section.label }}
          </s-radio-button>
        </s-radio-group>
      </s-flex>
      <router-view #default="{ Component, route: page }">
        <transition mode="out-in" @before-enter="scrollToTop()">
          <component :is="Component" :key="page.path" />
        </transition>
      </router-view>
    </main>
  </page-container>
</template>

<style lang="scss" scoped>
.admin-view {
  width: 100%;
  max-width: 68rem;
  margin: 0 auto;

  .head {
    margin-bottom: 1.75rem;
  }

  .title {
    margin: 0;
    font-size: clamp(1.875rem, 4vw, 2.75rem);
  }
}
</style>
