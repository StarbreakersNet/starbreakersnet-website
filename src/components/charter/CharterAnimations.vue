<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import LogoScene from "@/components/LogoScene.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterFigure from "@/components/charter/CharterFigure.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import SFlex from "@/components/c/sFlex.vue";
import SP from "@/components/c/sP.vue";
import STag from "@/components/c/sTag.vue";
import { LOGO_USES } from "@/models/LogoUse";
import type { LogoAnimation } from "@/types/LogoMotion";

const themeVars = useThemeVars();

function getDuration({ duration, hold }: LogoAnimation) {
  const seconds = `${duration.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} s`;

  return hold ? seconds : `${seconds} en boucle`;
}
</script>

<template>
  <charter-chapter class="charter-animations" title="Animations du logo">
    <s-p class="lead">
      Une seule animation par usage, montée avec les gestes du chapitre précédent. Elles servent sur
      le site, mais aussi sur Discord, en vidéo et en stream.
    </s-p>
    <charter-topic v-for="group in LOGO_USES" :key="group.title" :title="group.title">
      <template #intro>
        <s-p>{{ group.description }}</s-p>
      </template>
      <div class="figures">
        <charter-figure
          v-for="{ title, usage, description, animation, isWide, isOnSite } in group.animations"
          :key="title"
          :background="themeVars.brandPrimaryColor"
          :class="{ wide: isWide }"
          :description="`Pour ${usage}. ${description}`"
          :title>
          <logo-scene :animation class="scene" />
          <template #actions>
            <s-flex :size="6" class="details" wrap>
              <s-tag :bordered="false" size="small">{{ getDuration(animation) }}</s-tag>
              <s-tag v-if="isOnSite" :bordered="false" size="small" type="primary">
                Sur le site
              </s-tag>
            </s-flex>
          </template>
        </charter-figure>
      </div>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-animations {
  .lead {
    max-width: 62ch;
    margin-top: 1.5rem;
    text-wrap: pretty;
  }

  .figures {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-flow: dense;
    gap: 2rem 1.25rem;

    @media (max-width: variables.$sn-tablet) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .scene {
    height: 100%;
  }

  .wide {
    --figure-height: auto;

    grid-column: span 2;
  }

  .details {
    margin-top: 0.5rem;
  }
}
</style>
