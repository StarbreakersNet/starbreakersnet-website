<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { useRoute } from "vue-router";
import SBreadcrumb from "@/components/c/sBreadcrumb.vue";
import SBreadcrumbItem from "@/components/c/sBreadcrumbItem.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH1 from "@/components/c/sH1.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import SText from "@/components/c/sText.vue";
import { findAdminModule } from "@/utils/adminModules";

// Un écran du back office : fil d'Ariane, titre, actions, puis contenu
const {
  title,
  detail = "",
  sticky = false,
  loading = false,
} = defineProps<{
  title: string;
  detail?: string;
  /** L'en-tête reste en haut, pour garder "Enregistrer" sous la main */
  sticky?: boolean;
  /** Le titre n'est pas encore connu */
  loading?: boolean;
}>();

defineSlots<{
  default?(): unknown;
  actions?(): unknown;
  /** Avant le titre */
  media?(): unknown;
  /** Après le titre */
  extra?(): unknown;
}>();

const themeVars = useThemeVars();

// Lus une seule fois : pendant la transition, la page qui part voit déjà l'adresse de la suivante
const { meta, name } = useRoute();
const place = findAdminModule(meta.module);
const isRecord = !!meta.module && name !== meta.module;
</script>

<template>
  <div class="admin-page">
    <header :class="{ sticky }" class="head">
      <s-breadcrumb v-if="place && isRecord" class="breadcrumb">
        <s-breadcrumb-item v-if="place.group" :clickable="false">
          {{ place.group }}
        </s-breadcrumb-item>
        <s-breadcrumb-item>
          <router-link :to="{ name: place.module.routeName }">
            {{ place.module.label }}
          </router-link>
        </s-breadcrumb-item>
        <s-breadcrumb-item :clickable="false">
          <s-skeleton v-if="loading" class="crumb" text width="5rem" />
          <template v-else>{{ title }}</template>
        </s-breadcrumb-item>
      </s-breadcrumb>
      <s-flex :size="[24, 12]" justify="space-between" wrap>
        <s-flex :size="14" :wrap="false" class="heading">
          <slot name="media" />
          <div class="texts">
            <s-flex :size="10" wrap>
              <s-h1 class="title">
                <s-skeleton v-if="loading" text width="10rem" />
                <template v-else>{{ title }}</template>
              </s-h1>
              <slot name="extra" />
            </s-flex>
            <s-text v-if="detail" depth="3" tag="p">{{ detail }}</s-text>
          </div>
        </s-flex>
        <s-flex v-if="$slots.actions" :size="8" class="actions" wrap>
          <slot name="actions" />
        </s-flex>
      </s-flex>
    </header>
    <slot />
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.admin-page {
  max-width: 90rem;
  margin: 0 auto;
  padding: 1.5rem v-bind("themeVars.pageMargin") 3rem;

  .head {
    margin-bottom: 1.25rem;

    &.sticky {
      position: sticky;
      top: variables.$sn-admin-bar;
      z-index: 20;
      margin: -1.5rem calc(-1 * v-bind("themeVars.pageMargin")) 1.25rem;
      padding: 1.25rem v-bind("themeVars.pageMargin") 0.875rem;
      border-bottom: 1px solid v-bind("themeVars.dividerColor");
      background: v-bind("themeVars.pageColor");
    }
  }

  .breadcrumb {
    margin-bottom: 0.375rem;
  }

  .crumb {
    display: inline-block;
  }

  .heading,
  .texts {
    min-width: 0;
  }

  .title {
    overflow-wrap: anywhere;
  }

  @media (max-width: variables.$sn-phone) {
    padding-top: 1rem;

    .head.sticky {
      position: static;
      margin: 0 0 1rem;
      padding: 0;
      border: 0;

      .actions {
        position: fixed;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 20;
        padding: 0.75rem v-bind("themeVars.pageMargin") calc(0.75rem + env(safe-area-inset-bottom));
        border-top: 1px solid v-bind("themeVars.dividerColor");
        background: v-bind("themeVars.cardColor");

        :deep(.n-button) {
          flex: 1;
        }
      }
    }

    &:has(.sticky .actions) {
      padding-bottom: 6rem;
    }
  }
}
</style>
