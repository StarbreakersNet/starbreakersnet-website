<script lang="ts" setup>
import { computed, ref } from "vue";
import DevicePreview from "@/components/DevicePreview.vue";
import HomeSlide from "@/components/HomeSlide.vue";
import MainMenu from "@/components/MainMenu.vue";
import SFlex from "@/components/c/sFlex.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import type { SlideItem } from "@/models/SlideItem";

const { slide } = defineProps<{
  slide: SlideItem;
}>();

const DEVICES = {
  computer: { label: "Ordinateur", width: 1440, height: 900 },
  phone: { label: "Téléphone", width: 390, height: 844 },
};

const device = ref<keyof typeof DEVICES>("computer");

const screen = computed(() => DEVICES[device.value]);
</script>

<template>
  <s-flex :size="16" align="center" class="slide-preview" vertical>
    <s-radio-group v-model:value="device">
      <s-radio-button v-for="({ label }, name) in DEVICES" :key="name" :value="name">
        {{ label }}
      </s-radio-button>
    </s-radio-group>
    <device-preview :class="device" :height="screen.height" :width="screen.width">
      <div class="preview-home">
        <div class="preview-panel">
          <home-slide :slide="slide" />
        </div>
        <main-menu />
      </div>
    </device-preview>
  </s-flex>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.slide-preview {
  .phone {
    max-width: 17rem;
  }
}

.preview-home {
  @include variables.sn-home-measures;

  height: 100svh;
  overflow: hidden;
}

.preview-panel {
  position: relative;
  height: 100svh;
}
</style>
