<script lang="ts" setup>
import { IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand } from "@tabler/icons-vue";
import type { MenuOption } from "naive-ui";
import { NConfigProvider } from "naive-ui";
import { computed, h, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SMenu from "@/components/c/sMenu.vue";
import SScrollbar from "@/components/c/sScrollbar.vue";
import STag from "@/components/c/sTag.vue";
import { useMediaQuery } from "@/composables/useMediaQuery";
import type { AdminModule } from "@/models/AdminModule";
import { TOUCH_QUERY } from "@/models/ScreenQuery";
import { useAdminGalleryStore } from "@/stores/adminGallery";
import { useUserStore } from "@/stores/user";
import { getAllowedGroups } from "@/utils/adminModules";
import { renderIcon } from "@/utils/icons";
import { getAdminNavOverrideTheme, getNaiveTheme } from "@/utils/naiveTheme";

const collapsed = defineModel<boolean>("collapsed", { default: false });

const { collapsible = false } = defineProps<{
  collapsible?: boolean;
}>();

const emit = defineEmits<{
  navigated: [];
}>();

// En pixels, comme Naive UI les attend
const COLLAPSED_WIDTH = 60;
const ICON_SIZE = 19;

const route = useRoute();
const user = useUserStore();
const adminGallery = useAdminGalleryStore();

const isTouch = useMediaQuery(TOUCH_QUERY);

const theme = computed(() => getAdminNavOverrideTheme(user.settings.theme, isTouch.value));
const colors = computed(() => theme.value.common!);

const options = computed(() =>
  getAllowedGroups(user.can).flatMap<MenuOption>(({ label, modules }) => {
    if (!label) {
      return modules.map(toOption);
    }
    return collapsed.value
      ? [{ type: "divider", key: label }, ...modules.map(toOption)]
      : [{ type: "group", key: label, label, children: modules.map(toOption) }];
  })
);

/** Ce qui attend une décision, par module */
const waitingCounts = computed<Record<string, number | undefined>>(() => ({
  "admin-gallery": adminGallery.counts?.pending,
}));

const menuTheme = computed(() => ({
  itemHeight: colors.value.heightMedium,
  borderRadius: colors.value.borderRadius,
  groupTextColor: colors.value.textColor3,
  itemTextColor: colors.value.textColor2,
  itemIconColor: colors.value.textColor3,
  itemColorHover: colors.value.hoverColor,
  itemColorActive: "rgb(255 255 255 / 0.11)",
  itemColorActiveHover: "rgb(255 255 255 / 0.11)",
  itemColorActiveCollapsed: "rgb(255 255 255 / 0.11)",
  itemTextColorActive: "#fff",
  itemTextColorActiveHover: "#fff",
  itemIconColorActive: colors.value.brandAccentColor,
  itemIconColorActiveHover: colors.value.brandAccentColor,
  itemIconColorCollapsed: colors.value.textColor2,
}));

function toOption({ routeName, label, icon }: AdminModule): MenuOption {
  const waiting = waitingCounts.value[routeName];

  return {
    key: routeName,
    label: () => h(RouterLink, { to: { name: routeName } }, () => label),
    icon: () => renderIcon(icon),
    extra: waiting
      ? () =>
          h(STag, { bordered: false, round: true, size: "small", type: "warning" }, () => waiting)
      : undefined,
  };
}

watch(
  () => user.can("gallery"),
  isAllowed => isAllowed && adminGallery.loadCounts(),
  { immediate: true }
);
</script>

<template>
  <n-config-provider
    :theme="getNaiveTheme('dark')"
    :theme-overrides="theme"
    class="admin-nav"
    inline-theme-disabled>
    <router-link :class="{ collapsed }" :to="{ name: 'admin-dashboard' }" class="brand">
      <img alt="" src="/logo/logo-jaune.svg" />
      <span v-if="!collapsed" class="name">
        <strong>StarbreakersNet</strong>
        <span class="place">Administration</span>
      </span>
    </router-link>
    <s-scrollbar class="scroll">
      <s-menu
        :collapsed="collapsed"
        :collapsed-icon-size="ICON_SIZE"
        :collapsed-width="COLLAPSED_WIDTH"
        :icon-size="ICON_SIZE"
        :indent="12"
        :options="options"
        :root-indent="12"
        :theme-overrides="menuTheme"
        :value="route.meta.module"
        @update:value="emit('navigated')" />
    </s-scrollbar>
    <s-flex v-if="collapsible" :justify="collapsed ? 'center' : 'end'" class="foot">
      <s-button
        :tooltip="collapsed ? 'Déplier la navigation' : 'Réduire la navigation'"
        quaternary
        tooltip-position="right"
        @click="collapsed = !collapsed">
        <template #icon>
          <icon-layout-sidebar-left-expand v-if="collapsed" />
          <icon-layout-sidebar-left-collapse v-else />
        </template>
      </s-button>
    </s-flex>
  </n-config-provider>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.admin-nav {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: v-bind("colors.cardColor");
  color: v-bind("colors.textColor2");

  .brand {
    display: flex;
    flex: none;
    gap: 0.625rem;
    align-items: center;
    height: variables.$sn-admin-bar;
    padding: 0 1rem;
    color: #fff;

    &.collapsed {
      justify-content: center;
      padding: 0;
    }

    img {
      width: 1.75rem;
      height: 1.75rem;
    }
  }

  .name {
    display: grid;
    font-size: 0.9375rem;
    line-height: 1.2;
    white-space: nowrap;
  }

  .place {
    color: v-bind("colors.textColor3");
    font-size: 0.8125rem;
  }

  .scroll {
    flex: 1;
    min-height: 0;
  }

  .foot {
    padding: 0.5rem 0.75rem;
  }
}
</style>
