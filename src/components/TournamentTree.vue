<script lang="ts" setup>
import TournamentBracket from "@/components/TournamentBracket.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH2 from "@/components/c/sH2.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import type { TournamentMatch, TournamentTeam } from "@/types/Tournament";

// L'arbre sur la fiche d'un tournoi. Équipes et matchs sont absents tant qu'ils se chargent
const { matches, teams } = defineProps<{
  matches?: TournamentMatch[];
  teams?: TournamentTeam[];
}>();
</script>

<template>
  <s-flex :size="16" class="tournament-tree" vertical>
    <s-h2 class="title">Arbre</s-h2>
    <tournament-bracket v-if="matches && teams" :matches="matches" :teams="teams" />
    <s-skeleton v-else height="16rem" />
  </s-flex>
</template>

<style lang="scss" scoped>
.tournament-tree {
  margin-bottom: 2.5rem;

  .title {
    margin: 0;
    font-size: 1.375rem;
  }
}
</style>
