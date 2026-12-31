<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { ref } from "vue";

const { src } = defineProps<{
  /** Le logo prend sa place si elle est absente ou introuvable */
  src: string | null;
}>();

const themeVars = useThemeVars();

const failedSrc = ref<string>();
</script>

<template>
  <div class="event-image">
    <img
      v-if="src && src !== failedSrc"
      :src="src"
      alt=""
      class="picture"
      @error="failedSrc = src" />
    <img v-else alt="" class="logo" src="/logo/logo-jaune.svg" />
  </div>
</template>

<style lang="scss" scoped>
.event-image {
  display: grid;
  grid-template-rows: 100%;
  place-items: center;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: v-bind("themeVars.brandDeepColor");

  .picture {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .logo {
    height: 55%;
  }
}
</style>
