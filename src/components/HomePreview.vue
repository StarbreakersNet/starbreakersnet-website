<script lang="ts" setup>
import { computed, ref } from "vue";
import DevicePreview from "@/components/DevicePreview.vue";
import MainMenu from "@/components/MainMenu.vue";
import SFlex from "@/components/c/sFlex.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import { useUserStore } from "@/stores/user";
import { PHONE_QUERY } from "@/models/ScreenQuery";
import type { AppItem } from "@/models/AppItem";

// L'accueil sur un vrai écran, avec dans le slot la diapo à essayer
const { apps, aimedApp } = defineProps<{
  /** Apps du menu, celles du site si absent */
  apps?: AppItem[];
  aimedApp?: AppItem;
}>();

const DEVICES = {
  computer: { label: "Ordinateur", width: 1440, height: 900 },
  phone: { label: "Téléphone", width: 390, height: 844 },
};

const user = useUserStore();

const device = ref<keyof typeof DEVICES>(
  window.matchMedia(PHONE_QUERY).matches ? "phone" : "computer"
);

const screen = computed(() => DEVICES[device.value]);
</script>

<template>
  <s-flex :size="16" align="center" class="home-preview" vertical>
    <s-radio-group v-model:value="device">
      <s-radio-button v-for="({ label }, name) in DEVICES" :key="name" :value="name">
        {{ label }}
      </s-radio-button>
    </s-radio-group>
    <device-preview :class="device" :height="screen.height" :width="screen.width">
      <s-theme-provider :theme="user.settings.theme">
        <div class="preview-home">
          <div class="preview-panel">
            <slot />
          </div>
          <main-menu :aimed-app="aimedApp" :apps="apps" />
        </div>
      </s-theme-provider>
    </device-preview>
  </s-flex>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.home-preview {
  .phone {
    max-width: 17rem;
  }
}

.preview-home {
  @include variables.sn-home-measures;

  height: 100svh;
  font-size: 1.0625rem;
  overflow: hidden;
}

.preview-panel {
  position: relative;
  height: 100svh;
}
</style>
