<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import LogoScene from "@/components/LogoScene.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterFigure from "@/components/charter/CharterFigure.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import SP from "@/components/c/sP.vue";
import { LOGO_PIECES } from "@/models/LogoGesture";

const themeVars = useThemeVars();
</script>

<template>
  <charter-chapter class="charter-gestures" title="Gestes du logo">
    <s-p class="lead">
      Un morceau, un état, un seul geste. Une étoile apparaît, attend, réagit et disparaît toujours
      de la même façon, sur le site comme en vidéo. Le logo entier n'a pas de geste à lui : il
      additionne ceux de ses morceaux. Un geste peut se jouer plus vite ou plus lentement, sa forme
      ne change pas.
    </s-p>
    <charter-topic v-for="piece in LOGO_PIECES" :key="piece.id" :title="piece.title">
      <template #intro>
        <s-p>{{ piece.description }}</s-p>
      </template>
      <div class="figures">
        <charter-figure
          v-for="{ state, name, description, animation } in piece.gestures"
          :key="state"
          :background="themeVars.brandPrimaryColor"
          :description="`${name}. ${description}`"
          :title="state">
          <logo-scene :animation class="scene" />
        </charter-figure>
      </div>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-gestures {
  .lead {
    max-width: 62ch;
    margin-top: 1.5rem;
    text-wrap: pretty;
  }

  .figures {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 2rem 1.25rem;

    @media (max-width: variables.$sn-tablet) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .scene {
    max-width: 13.75rem;
  }
}
</style>
