<script lang="ts" setup>
import { IconMenu2, IconPlus, IconSearch, IconWorld } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import { useRouter } from "vue-router";
import UserMenu from "@/components/UserMenu.vue";
import SButton from "@/components/c/sButton.vue";
import SDropdown from "@/components/c/sDropdown.vue";
import SFlex from "@/components/c/sFlex.vue";
import { useUserStore } from "@/stores/user";
import { getAllowedGroups } from "@/utils/adminModules";
import { renderIcon } from "@/utils/icons";

const { narrow = false } = defineProps<{
  /** La navigation est dans un tiroir */
  narrow?: boolean;
}>();

const emit = defineEmits<{
  menuOpened: [];
  searchOpened: [];
}>();

const router = useRouter();
const user = useUserStore();
const themeVars = useThemeVars();

const shortcut = navigator.platform.startsWith("Mac") ? "⌘ K" : "Ctrl K";

const creations = computed(() =>
  getAllowedGroups(user.can)
    .flatMap(({ modules }) => modules)
    .filter(({ creation }) => creation)
    .map(({ creation, icon }) => ({
      key: creation!.routeName,
      label: creation!.label,
      icon: () => renderIcon(icon),
    }))
);

function openRoute(name: string) {
  router.push({ name });
}
</script>

<template>
  <header class="admin-top-bar">
    <s-button v-if="narrow" quaternary tooltip="Menu" @click="emit('menuOpened')">
      <template #icon>
        <icon-menu-2 />
      </template>
    </s-button>
    <button class="search" type="button" @click="emit('searchOpened')">
      <icon-search />
      <span class="label">Rechercher</span>
      <kbd v-if="!narrow">{{ shortcut }}</kbd>
    </button>
    <s-flex :size="8" :wrap="false" class="actions">
      <s-dropdown
        v-if="creations.length"
        :options="creations"
        placement="bottom-end"
        trigger="click"
        @select="openRoute($event)">
        <s-button :secondary="narrow" :type="narrow ? 'default' : 'primary'">
          <template #icon>
            <icon-plus />
          </template>
          <template v-if="!narrow" #default>Créer</template>
        </s-button>
      </s-dropdown>
      <s-button
        quaternary
        tooltip="Voir le site"
        tooltip-position="bottom"
        @click="openRoute('home')">
        <template #icon>
          <icon-world />
        </template>
      </s-button>
      <user-menu />
    </s-flex>
  </header>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.admin-top-bar {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  gap: 0.5rem;
  align-items: center;
  height: variables.$sn-admin-bar;
  padding: 0 v-bind("themeVars.pageMargin");
  border-bottom: 1px solid v-bind("themeVars.dividerColor");
  background: v-bind("themeVars.cardColor");

  .search {
    display: flex;
    flex: 0 1 22rem;
    gap: 0.5rem;
    align-items: center;
    height: v-bind("themeVars.heightMedium");
    padding: 0 0.5rem 0 0.75rem;
    border: 1px solid v-bind("themeVars.dividerColor");
    border-radius: v-bind("themeVars.borderRadius");
    background: v-bind("themeVars.pageColor");
    color: v-bind("themeVars.textColor3");
    font: inherit;
    font-size: 0.875rem;
    cursor: pointer;

    &:hover {
      border-color: v-bind("themeVars.borderColor");
    }

    &:focus-visible {
      outline: 2px solid v-bind("themeVars.primaryColor");
      outline-offset: 1px;
    }
  }

  .label {
    flex: 1;
    text-align: left;
  }

  kbd {
    padding: 0.0625rem 0.375rem;
    border: 1px solid v-bind("themeVars.dividerColor");
    border-radius: 0.3125rem;
    font: inherit;
    font-size: 0.75rem;
  }

  .actions {
    margin-left: auto;
  }
}
</style>
