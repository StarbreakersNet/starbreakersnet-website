<script setup lang="ts">
import { IconLogin2, IconLogout, IconTool } from "@tabler/icons-vue";
import { useRoute, useRouter } from "vue-router";
import BrandPage from "@/components/BrandPage.vue";
import SButton from "@/components/c/sButton.vue";
import { useAuthStore } from "@/stores/auth";
import { useSiteSettingsStore } from "@/stores/siteSettings";
import { useUserStore } from "@/stores/user";

const DEFAULT_MESSAGE = "On bricole un peu, le site revient très vite.";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const siteSettings = useSiteSettingsStore();
const user = useUserStore();

// Voir AuthGate.vue
function openLogin() {
  router.push({ query: { ...route.query, login: "1" } });
}
</script>

<template>
  <brand-page
    :description="siteSettings.settings.maintenanceMessage || DEFAULT_MESSAGE"
    loading
    title="Site en maintenance">
    <template #ring>
      <icon-tool />
    </template>
    <template v-if="siteSettings.settings.maintenance" #actions>
      <s-button v-if="user.infos.connected" secondary @click="auth.logout()">
        <template #icon>
          <icon-logout />
        </template>
        Se déconnecter
      </s-button>
      <s-button v-else secondary @click="openLogin()">
        <template #icon>
          <icon-login-2 />
        </template>
        Se connecter
      </s-button>
    </template>
  </brand-page>
</template>
