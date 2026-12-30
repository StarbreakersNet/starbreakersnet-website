<script lang="ts" setup>
import { IconSpeakerphone } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import type { Announcement } from "@/types/Announcement";

// En haut de l'accueil : à côté de l'en-tête sur un grand écran, en dessous sinon
const { announcement } = defineProps<{
  announcement: Announcement;
}>();

const emit = defineEmits<{
  closed: [];
}>();

const themeVars = useThemeVars();

const alertTheme = computed(() => ({
  borderRadius: themeVars.value.borderRadiusLarge,
  // Une seule valeur : Naive UI s'en sert dans un calc() pour garder la place du bouton de fermeture
  padding: "0.75rem",
}));
</script>

<template>
  <div class="announcement-banner">
    <s-alert
      :theme-overrides="alertTheme"
      :type="announcement.important ? 'warning' : 'info'"
      closable
      @close="emit('closed')">
      <template #icon>
        <icon-speakerphone />
      </template>
      <template #default>
        {{ announcement.text }}
        <s-button
          v-if="announcement.link"
          :href="announcement.link"
          link
          rel="noopener"
          target="_blank">
          {{ announcement.linkLabel }}
        </s-button>
      </template>
    </s-alert>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.announcement-banner {
  position: absolute;
  top: 1.75rem;
  left: 50%;
  z-index: 1;
  width: max-content;
  // Laisse sa place au bouton du profil, des deux côtés pour rester au milieu
  max-width: min(46rem, calc(100vw - 2 * (v-bind("themeVars.pageMargin") + 13rem)));
  translate: -50% 0;
  border-radius: v-bind("themeVars.borderRadiusLarge");
  // Le fond d'une alerte laisse voir le carrousel, que sa vidéo rend illisible
  background: v-bind("themeVars.popoverColor");
  box-shadow: v-bind("themeVars.boxShadow2");

  @media (max-width: variables.$sn-tablet) {
    top: 5.75rem;
    max-width: calc(100vw - 1.75rem);
  }

  @media (max-width: variables.$sn-phone) {
    top: 5rem;
  }
}
</style>
