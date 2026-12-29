<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import type { RouteLocationRaw } from "vue-router";
import SFlex from "@/components/c/sFlex.vue";
import SText from "@/components/c/sText.vue";

// Un élément nommé dans une liste : vignette, titre qui mène à sa fiche et précision
const {
  title,
  detail = "",
  phoneDetail = "",
  to,
} = defineProps<{
  title: string;
  detail?: string;
  /** Précision pour téléphone, où la liste perd des colonnes */
  phoneDetail?: string;
  to?: RouteLocationRaw;
}>();

defineSlots<{
  media?(): unknown;
  /** À côté du titre */
  extra?(): unknown;
}>();

const themeVars = useThemeVars();
</script>

<template>
  <s-flex :size="12" :wrap="false" class="admin-record">
    <slot name="media" />
    <div class="texts">
      <s-flex :size="6" :wrap="false">
        <router-link v-if="to" :to="to" class="title">{{ title }}</router-link>
        <span v-else class="title">{{ title }}</span>
        <slot name="extra" />
      </s-flex>
      <s-text v-if="detail" class="detail" depth="3" tag="div">{{ detail }}</s-text>
      <s-text v-if="phoneDetail" class="detail phone" depth="3" tag="div">{{ phoneDetail }}</s-text>
    </div>
  </s-flex>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.admin-record {
  min-width: 0;

  .texts {
    min-width: 0;
  }

  .title,
  .detail {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .title {
    font-weight: 600;
  }

  a.title:hover {
    color: v-bind("themeVars.primaryColor");
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  .detail {
    font-size: 0.8125rem;
  }

  @media (max-width: variables.$sn-phone) {
    .title {
      white-space: normal;
    }
  }

  @media (min-width: calc(variables.$sn-phone + 1px)) {
    .phone {
      display: none;
    }
  }
}
</style>
