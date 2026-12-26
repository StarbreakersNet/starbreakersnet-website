<script lang="ts" setup>
import { version } from "@/../package.json";
import HA from "@/components/c/hA.vue";
import HFlex from "@/components/c/hFlex.vue";
import HModal from "@/components/c/hModal.vue";
import HText from "@/components/c/hText.vue";

const show = defineModel<boolean>("show", { required: true });

const currentYear = new Date().getFullYear();

function handleCharterClick(event: MouseEvent, navigate: (event: MouseEvent) => void) {
  show.value = false;
  navigate(event);
}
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
      <h-text>
        Pour parler des Starbreakers en images, tout est dans la
        <router-link #default="{ href, navigate }" :to="{ name: 'charter' }" custom>
          <h-a :href="href" class="charter-link" @click="handleCharterClick($event, navigate)">
            charte graphique
          </h-a>
        </router-link>
        : logos à télécharger, couleurs et composants.
      </h-text>
      <h-text class="version" depth="3">Version {{ version }} © 2024–{{ currentYear }}</h-text>
    </h-flex>
  </h-modal>
</template>

<style lang="scss" scoped>
// Sans l'espace de fin que laisse la mise en forme du code sous le soulignement
.charter-link {
  display: inline-block;
}

.version {
  font-size: 0.875rem;
}
</style>
