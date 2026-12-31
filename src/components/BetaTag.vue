<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import STag from "@/components/c/sTag.vue";
import { IS_BETA } from "@/utils/environment";

const themeVars = useThemeVars();
</script>

<template>
  <s-tag
    v-if="IS_BETA"
    :bordered="false"
    :color="{ color: themeVars.brandAccentColor, textColor: themeVars.brandPrimaryColor }"
    round
    size="small"
    strong>
    Beta
  </s-tag>
</template>
