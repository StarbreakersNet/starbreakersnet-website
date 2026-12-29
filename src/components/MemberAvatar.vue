<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import SAvatar from "@/components/c/sAvatar.vue";

const { name, size = 32 } = defineProps<{
  name: string;
  size?: number;
}>();

const themeVars = useThemeVars();

const initials = computed(() => name.slice(0, 2).toUpperCase());
</script>

<template>
  <s-avatar
    :color="themeVars.buttonColor2Hover"
    :size="size"
    :style="{ fontSize: `${size * 0.4}px` }"
    class="member-avatar"
    round>
    {{ initials }}
  </s-avatar>
</template>

<style lang="scss" scoped>
.member-avatar {
  flex: none;
  color: v-bind("themeVars.textColor2");
  font-weight: 600;
}
</style>
