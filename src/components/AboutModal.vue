<script lang="ts" setup>
import { version } from "@/../package.json";
import HA from "@/components/c/hA.vue";
import HFlex from "@/components/c/hFlex.vue";
import HModal from "@/components/c/hModal.vue";
import HText from "@/components/c/hText.vue";

const show = defineModel<boolean>("show", { required: true });

const currentYear = new Date().getFullYear();
</script>

<template>
  <h-modal
    v-model:show="show"
    preset="dialog"
    title="Portail des Starbreakers"
    transform-origin="center">
    <h-flex :size="18" vertical>
      <h-text>
        Actuellement un simple site vitrine mais comme il s'agit d'un grand terrain de jeu pour
        votre renard, le site s'agrémentera de pleins de belles choses au fil du temps.
      </h-text>
      <h-text>
        Si vous êtes intéressé pour participer au développement, n'hésitez pas à contacter
        <strong>TheRedfoox</strong>
        sur Discord ou à passer sur notre
        <h-a href="https://github.com/StarbreakersNet" target="_blank">GitHub</h-a>
      </h-text>
      <h-text class="version" depth="3">Version {{ version }} © 2024–{{ currentYear }}</h-text>
    </h-flex>
  </h-modal>
</template>

<style lang="scss" scoped>
.version {
  font-size: 0.875rem;
}
</style>
