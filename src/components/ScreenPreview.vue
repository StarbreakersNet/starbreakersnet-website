<script lang="ts" setup>
import { computed, ref } from "vue";
import DevicePreview from "@/components/DevicePreview.vue";
import SFlex from "@/components/c/sFlex.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import { useUserStore } from "@/stores/user";
import { PHONE_QUERY } from "@/models/ScreenQuery";

// Une page du site telle qu'un ordinateur ou un téléphone la montrera, dans le thème du membre
const { tall = false } = defineProps<{
  /** Montre aussi le début de ce qui demande de défiler */
  tall?: boolean;
}>();

const TALL_RATIO = 1.5;

const DEVICES = {
  computer: { label: "Ordinateur", width: 1440, height: 900 },
  phone: { label: "Téléphone", width: 390, height: 844 },
};

const user = useUserStore();

const device = ref<keyof typeof DEVICES>(
  window.matchMedia(PHONE_QUERY).matches ? "phone" : "computer"
);

const screen = computed(() => {
  const { width, height } = DEVICES[device.value];

  return { width, height: tall ? height * TALL_RATIO : height };
});
</script>

<template>
  <s-flex :size="16" align="center" class="screen-preview" vertical>
    <s-radio-group v-model:value="device">
      <s-radio-button v-for="({ label }, name) in DEVICES" :key="name" :value="name">
        {{ label }}
      </s-radio-button>
    </s-radio-group>
    <device-preview :class="device" :height="screen.height" :width="screen.width">
      <s-theme-provider :theme="user.settings.theme">
        <slot />
      </s-theme-provider>
    </device-preview>
  </s-flex>
</template>

<style lang="scss" scoped>
.screen-preview {
  .phone {
    max-width: 17rem;
  }
}
</style>
