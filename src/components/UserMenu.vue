<script setup lang="ts">
import {
  IconInfoCircle,
  IconLogin2,
  IconLogout,
  IconMoon,
  IconScale,
  IconSun,
  IconUser,
  IconUserCircle,
} from "@tabler/icons-vue";
import type { ButtonProps, DropdownOption } from "naive-ui";
import { computed, h, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { version } from "@/../package.json";
import AboutModal from "@/components/AboutModal.vue";
import HeaderCapsule from "@/components/HeaderCapsule.vue";
import TimeClock from "@/components/TimeClock.vue";
import HDropdown from "@/components/c/hDropdown.vue";
import { useAuthStore } from "@/stores/auth";
import { useSettingsStore } from "@/stores/settings";
import { useUserStore } from "@/stores/user";
import { renderIcon } from "@/utils/icons";
import { formatUserTag } from "@/utils/userTag";

const auth = useAuthStore();
const user = useUserStore();
const settings = useSettingsStore();
const route = useRoute();
const router = useRouter();

// L'avatar rond touche presque le bord du bouton
const TRIGGER_THEME: ButtonProps["themeOverrides"] = { paddingMedium: "0 7px 0 20px" };

const LOGIN_OPTION: DropdownOption = {
  label: "Se connecter",
  key: "login",
  icon: () => renderIcon(IconLogin2),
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
  ];
}

function renderIdentity() {
  const me = user.infos.me;

  return h("div", { class: "user-identity" }, [
    h("span", { class: "username" }, me?.username ?? undefined),
    me && h("span", { class: "tag" }, formatUserTag(me.tag)),
  ]);
}

function renderVersion() {
  return h("div", { class: "app-version" }, `Version ${version}`);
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
    <h-dropdown
      :options="options"
      class="user-dropdown"
      placement="bottom-end"
      trigger="click"
      @select="handleSelect($event)">
      <header-capsule :theme-overrides="TRIGGER_THEME">
        <time-clock />
        <span class="avatar">
          <transition mode="out-in" name="scale">
            <icon-user-circle v-if="user.infos.connected" key="member" />
            <icon-user v-else key="visitor" />
          </transition>
        </span>
      </header-capsule>
    </h-dropdown>
    <about-modal v-model:show="showAbout" />
  </div>
</template>

<style lang="scss" scoped>
.avatar {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  margin-left: 12px;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.24);
  font-size: 1rem;
}
</style>

<style lang="scss">
// Non scoped : le menu est rendu hors du composant (téléporté dans body)
.user-dropdown.n-dropdown-menu {
  width: 272px;

  .user-identity {
    padding: 8px 16px 10px;
    overflow: hidden;
    text-overflow: ellipsis;

    .username {
      font-weight: 700;
    }

    .tag {
      color: var(--text-color-3);
    }
  }

  .app-version {
    padding: 8px 16px;
    color: var(--text-color-3);
    font-size: 0.875rem;
  }
}
</style>
