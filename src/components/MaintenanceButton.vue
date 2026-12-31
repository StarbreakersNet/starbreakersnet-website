<script lang="ts" setup>
import { IconTool } from "@tabler/icons-vue";
import { computed } from "vue";
import { useRouter } from "vue-router";
import SButton from "@/components/c/sButton.vue";
import { useMediaQuery } from "@/composables/useMediaQuery";
import { PHONE_QUERY } from "@/models/ScreenQuery";
import { useSiteSettingsStore } from "@/stores/siteSettings";
import { useUserStore } from "@/stores/user";

// Pendant une maintenance, rappelle à qui voit quand même le site que les visiteurs ne le voient pas
const router = useRouter();
const siteSettings = useSiteSettingsStore();
const user = useUserStore();
const isPhone = useMediaQuery(PHONE_QUERY);

const isVisible = computed(() => siteSettings.settings.maintenance && user.can("settings"));

function openSettings() {
  router.push({ name: "admin-settings" });
}
</script>

<template>
  <s-button
    v-if="isVisible"
    secondary
    tooltip="Le site est fermé aux visiteurs"
    tooltip-position="bottom"
    type="warning"
    @click="openSettings()">
    <template #icon>
      <icon-tool />
    </template>
    <template v-if="!isPhone" #default>Maintenance</template>
  </s-button>
</template>
