<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import SScrollbar from "@/components/c/sScrollbar.vue";
import SText from "@/components/c/sText.vue";
import type { TournamentMatch, TournamentTeam } from "@/types/Tournament";
import { getMatchSides, groupByRound } from "@/utils/tournament";

// L'arbre d'un tournoi : une colonne par tour, du premier à la finale
const { matches, teams } = defineProps<{
  matches: TournamentMatch[];
  teams: TournamentTeam[];
}>();

defineSlots<{
  /** À droite des deux équipes d'un match */
  action?: (props: { match: TournamentMatch }) => unknown;
}>();

const themeVars = useThemeVars();

const rounds = computed(() =>
  groupByRound(matches).map(round => ({
    name: round.name,
    matches: round.matches.map(match => ({ match, sides: getMatchSides(match, teams) })),
  }))
);
</script>

<template>
  <s-scrollbar x-scrollable>
    <div class="tournament-bracket">
      <section v-for="round in rounds" :key="round.name" class="round">
        <s-text class="name" depth="3" tag="h3">{{ round.name }}</s-text>
        <div class="matches">
          <div v-for="{ match, sides } in round.matches" :key="match.id" class="slot">
            <div class="match">
              <div class="sides">
                <div
                  v-for="{ side, name, known, mine, score, won, lost, forfeited } in sides"
                  :key="side"
                  :class="{ unknown: !known, mine, won, lost }"
                  class="side">
                  <span class="team">{{ name }}</span>
                  <span v-if="score !== null" class="score">{{ score }}</span>
                  <span v-else-if="forfeited" class="forfeit">Forfait</span>
                </div>
              </div>
              <slot :match="match" name="action" />
            </div>
          </div>
        </div>
      </section>
    </div>
  </s-scrollbar>
</template>

<style lang="scss" scoped>
$gap: 2.5rem;

.tournament-bracket {
  display: flex;
  gap: $gap;
  width: max-content;
  min-width: 100%;
  padding-bottom: 1rem;

  .round {
    display: flex;
    flex: 1;
    flex-direction: column;
    width: 13rem;
    max-width: 20rem;
  }

  .name {
    margin: 0 0 0.75rem;
    font-weight: 600;
    font-size: 0.875rem;
  }

  .matches {
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  // Chaque match prend la hauteur des deux dont il reçoit les gagnants
  .slot {
    position: relative;
    display: flex;
    flex: 1;
    align-items: center;
    padding-block: 0.375rem;

    &::before,
    &::after {
      position: absolute;
      width: calc($gap / 2);
      border: 0 solid v-bind("themeVars.borderColor");
    }
  }

  .round:not(:last-child) .slot::after {
    right: calc($gap / -2);
    height: 50%;
    border-right-width: 1px;
    content: "";
  }

  .round:not(:last-child) .slot:nth-child(odd)::after {
    top: 50%;
    border-top-width: 1px;
  }

  .round:not(:last-child) .slot:nth-child(even)::after {
    bottom: 50%;
    border-bottom-width: 1px;
  }

  .round:not(:first-child) .slot::before {
    top: 50%;
    left: calc($gap / -2);
    border-top-width: 1px;
    content: "";
  }

  .match {
    display: flex;
    align-items: center;
    width: 100%;
    overflow: hidden;
    border: 1px solid v-bind("themeVars.borderColor");
    border-radius: 0.75rem;
    background: v-bind("themeVars.cardColor");
  }

  .sides {
    flex: 1;
    min-width: 0;
  }

  .side {
    display: flex;
    gap: 0.5rem;
    justify-content: space-between;
    padding: 0.375rem 0.75rem;

    & + .side {
      border-top: 1px solid v-bind("themeVars.borderColor");
    }
  }

  .team {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .score {
    font-variant-numeric: tabular-nums;
  }

  .forfeit {
    font-size: 0.8125rem;
  }

  .won {
    font-weight: 700;
  }

  .mine {
    color: v-bind("themeVars.primaryColor");
  }

  .lost,
  .unknown {
    opacity: 0.55;
  }
}
</style>
