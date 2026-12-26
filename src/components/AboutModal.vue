<script lang="ts" setup>
import { version } from "@/../package.json";
import SA from "@/components/c/sA.vue";
import SFlex from "@/components/c/sFlex.vue";
import SModal from "@/components/c/sModal.vue";
import SText from "@/components/c/sText.vue";

const show = defineModel<boolean>("show", { required: true });

const currentYear = new Date().getFullYear();

function handleCharterClick(event: MouseEvent, navigate: (event: MouseEvent) => void) {
  show.value = false;
  navigate(event);
}
</script>

<template>
  <s-modal
    v-model:show="show"
    preset="dialog"
    title="Portail des Starbreakers"
    transform-origin="center">
    <s-flex :size="18" vertical>
      <s-text>
        Actuellement un simple site vitrine mais comme il s'agit d'un grand terrain de jeu pour
        votre renard, le site s'agrémentera de pleins de belles choses au fil du temps.
      </s-text>
      <s-text>
        Si vous êtes intéressé pour participer au développement, n'hésitez pas à contacter
        <strong>TheRedfoox</strong>
        sur Discord ou à passer sur notre
        <s-a href="https://github.com/StarbreakersNet" target="_blank">GitHub</s-a>
      </s-text>
      <s-text>
        Pour parler des Starbreakers en images, tout est dans la
        <router-link #default="{ href, navigate }" :to="{ name: 'charter' }" custom>
          <s-a :href="href" class="charter-link" @click="handleCharterClick($event, navigate)">
            charte graphique
          </s-a>
        </router-link>
        : logos à télécharger, couleurs et composants.
      </s-text>
      <s-text class="version" depth="3">Version {{ version }} © 2024–{{ currentYear }}</s-text>
    </s-flex>
  </s-modal>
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
