<script setup lang="ts">
import {
  IconInfoCircle,
  IconLogin2,
  IconLogout,
  IconMoon,
  IconScale,
  IconSettings,
  IconSun,
  IconUser,
  IconUserCircle,
} from "@tabler/icons-vue";
import { type DropdownOption, useThemeVars } from "naive-ui";
import { computed, h, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { version } from "@/../package.json";
import SText from "@/components/c/sText.vue";
import AboutModal from "@/components/AboutModal.vue";
import SBadge from "@/components/c/sBadge.vue";
import SButton from "@/components/c/sButton.vue";
import SDropdown from "@/components/c/sDropdown.vue";
import { useMediaQuery } from "@/composables/useMediaQuery";
import { TOUCH_QUERY } from "@/models/ScreenQuery";
import { useAuthStore } from "@/stores/auth";
import { useSettingsStore } from "@/stores/settings";
import { useUserStore } from "@/stores/user";
import { IS_BETA } from "@/utils/environment";
import { renderIcon } from "@/utils/icons";
import { formatUserTag } from "@/utils/userTag";

const auth = useAuthStore();
const user = useUserStore();
const settings = useSettingsStore();
const route = useRoute();
const router = useRouter();
const themeVars = useThemeVars();
const isTouch = useMediaQuery(TOUCH_QUERY);

const LOGIN_OPTION: DropdownOption = {
  label: "Se connecter",
  key: "login",
  icon: () => renderIcon(IconLogin2),
};
const ADMIN_OPTION: DropdownOption = {
  label: "Administration",
  key: "admin-dashboard",
  icon: () => renderIcon(IconSettings),
};
const LOGOUT_OPTION: DropdownOption = {
  label: "Se déconnecter",
  key: "logout",
  icon: () => renderIcon(IconLogout),
};

const isDark = computed(() => user.settings.theme === "dark");

const options = computed<DropdownOption[]>(() => [
  ...(user.infos.connected ? memberOptions() : [LOGIN_OPTION]),
  {
    label: isDark.value ? "Thème clair" : "Thème sombre",
    key: "theme",
    icon: () => renderIcon(isDark.value ? IconSun : IconMoon),
  },
  { label: "À propos", key: "about", icon: () => renderIcon(IconInfoCircle) },
  { label: "Mentions légales", key: "legal", icon: () => renderIcon(IconScale) },
  ...(user.infos.connected ? [LOGOUT_OPTION] : []),
  { key: "version", type: "render", render: renderVersion },
]);

const showAbout = ref(false);

// En tête du menu d'un membre : "Renard#0421"
function memberOptions(): DropdownOption[] {
  return [
    { key: "identity", type: "render", render: renderIdentity },
    { label: "Mon compte", key: "account", icon: () => renderIcon(IconUser) },
    ...(user.infos.permissions.length && route.meta.layout !== "admin" ? [ADMIN_OPTION] : []),
  ];
}

function renderIdentity() {
  const me = user.infos.me;

  return h("div", { class: "user-identity" }, [
    h("span", { class: "username" }, me?.username ?? undefined),
    me && h(SText, { depth: 3 }, () => formatUserTag(me.tag)),
  ]);
}

function renderVersion() {
  return h(SText, { class: "app-version", depth: 3, tag: "div" }, () => `Version ${version}`);
}

// Voir AuthGate.vue
function openLogin() {
  router.push({ query: { ...route.query, login: "1" } });
}

function handleSelect(key: string) {
  switch (key) {
    case "login":
      openLogin();
      break;
    case "logout":
      auth.logout();
      break;
    case "theme":
      settings.toggleTheme();
      break;
    case "about":
      showAbout.value = true;
      break;
    default:
      router.push({ name: key });
  }
}
</script>

<template>
  <div class="user-menu">
    <s-dropdown
      :options="options"
      class="user-dropdown"
      placement="bottom-end"
      trigger="click"
      @select="handleSelect($event)">
      <s-badge
        :color="themeVars.brandAccentColor"
        :offset="isTouch ? ['-0.375rem', 0] : ['0.125rem', '-0.25rem']"
        :show="IS_BETA"
        class="beta-badge"
        value="Beta">
        <s-button circle secondary size="small">
          <template #icon>
            <transition mode="out-in" name="scale">
              <icon-user-circle v-if="user.infos.connected" key="member" />
              <icon-user v-else key="visitor" />
            </transition>
          </template>
        </s-button>
      </s-badge>
    </s-dropdown>
    <about-modal v-model:show="showAbout" />
  </div>
</template>

<style lang="scss" scoped>
.beta-badge :deep(.n-badge-sup) {
  color: v-bind("themeVars.brandPrimaryColor");
  font-weight: 700;
}
</style>

<style lang="scss">
// Non scoped : le menu est rendu hors du composant (téléporté dans body)
.user-dropdown.n-dropdown-menu {
  width: 17rem;

  .user-identity {
    padding: 0.5rem 1rem 0.625rem;
    overflow: hidden;
    text-overflow: ellipsis;

    .username {
      font-weight: 700;
    }
  }

  .app-version {
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
  }
}
</style>
