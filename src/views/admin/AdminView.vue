<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { ref } from "vue";
import AdminNav from "@/components/AdminNav.vue";
import AdminSearch from "@/components/AdminSearch.vue";
import AdminTopBar from "@/components/AdminTopBar.vue";
import PageTransition from "@/components/PageTransition.vue";
import SDrawer from "@/components/c/sDrawer.vue";
import { useMediaQuery } from "@/composables/useMediaQuery";
import { TABLET_QUERY } from "@/models/ScreenQuery";

const themeVars = useThemeVars();
const isNarrow = useMediaQuery(TABLET_QUERY);

const collapsed = ref(false);
const showMenu = ref(false);
const showSearch = ref(false);
</script>

<template>
  <div :class="{ collapsed, narrow: isNarrow }" class="admin-view">
    <aside v-if="!isNarrow" class="side">
      <admin-nav v-model:collapsed="collapsed" collapsible />
    </aside>
    <s-drawer :auto-focus="false" v-else v-model:show="showMenu" :width="272" placement="left">
      <admin-nav @navigated="showMenu = false" />
    </s-drawer>
    <div class="content">
      <admin-top-bar
        :narrow="isNarrow"
        @menu-opened="showMenu = true"
        @search-opened="showSearch = true" />
      <main>
        <router-view #default="{ Component, route: page }">
          <page-transition>
            <component :is="Component" v-if="Component" :key="page.path" />
          </page-transition>
        </router-view>
      </main>
    </div>
    <admin-search v-model:show="showSearch" />
  </div>
</template>

<style lang="scss" scoped>
.admin-view {
  display: grid;
  grid-template-columns: 15.5rem minmax(0, 1fr);
  min-height: 100svh;
  background: v-bind("themeVars.pageColor");
  color: v-bind("themeVars.textColor2");
  font-size: 0.875rem;

  &.collapsed {
    grid-template-columns: 3.75rem minmax(0, 1fr);
  }

  &.narrow {
    grid-template-columns: minmax(0, 1fr);
  }

  .side {
    position: sticky;
    top: 0;
    height: 100svh;
  }
}
</style>
