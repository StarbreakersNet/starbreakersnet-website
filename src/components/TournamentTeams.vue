<script lang="ts" setup>
import { IconUserMinus } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SH2 from "@/components/c/sH2.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import SText from "@/components/c/sText.vue";
import { useConfirm } from "@/composables/useConfirm";
import type { Tournament, TournamentPlayer, TournamentTeam } from "@/types/Tournament";
import { isSolo } from "@/utils/tournament";
import { formatUserTag } from "@/utils/userTag";

const {
  tournament,
  teams,
  editable = false,
} = defineProps<{
  tournament: Tournament;
  /** Absentes tant qu'elles se chargent */
  teams?: TournamentTeam[];
  /** Le capitaine peut encore retirer un joueur */
  editable?: boolean;
}>();

const emit = defineEmits<{
  playerRemoved: [playerId: number];
}>();

const themeVars = useThemeVars();
const confirm = useConfirm();

const title = computed(() => (isSolo(tournament) ? "Joueurs" : "Équipes"));

function isMyCaptaincy({ players }: TournamentTeam) {
  return !!players?.[0]?.mine;
}

async function removePlayer({ id, username }: TournamentPlayer) {
  const confirmed = await confirm({
    title: `Retirer ${username} de l'équipe ?`,
    content: "Le code d'invitation reste le même : cette personne peut revenir avec.",
    action: "Retirer",
    danger: true,
  });

  if (confirmed) {
    emit("playerRemoved", id);
  }
}
</script>

<template>
  <s-skeleton v-if="!teams" text width="12rem" />
  <s-flex v-else-if="teams.length" :size="16" class="tournament-teams" vertical>
    <s-h2 class="title">{{ title }}</s-h2>
    <div class="list">
      <s-card v-for="team in teams" :key="team.id" :class="{ mine: team.mine }" size="small">
        <strong class="name">{{ team.name }}</strong>
        <s-flex v-if="team.players && !isSolo(tournament)" :size="4" class="players" vertical>
          <s-flex
            v-for="(player, index) in team.players"
            :key="player.id"
            :size="8"
            :wrap="false"
            justify="space-between">
            <span class="player">
              {{ player.username }}
              <s-text depth="3">
                {{ formatUserTag(player.tag) }}{{ index === 0 ? ", capitaine" : "" }}
              </s-text>
            </span>
            <s-button
              v-if="editable && index > 0 && isMyCaptaincy(team)"
              quaternary
              size="tiny"
              tooltip="Retirer"
              @click="removePlayer(player)">
              <template #icon>
                <icon-user-minus />
              </template>
            </s-button>
          </s-flex>
          <s-text v-if="team.players.length < tournament.teamSize" depth="3">
            {{ team.players.length }} sur {{ tournament.teamSize }}
          </s-text>
        </s-flex>
      </s-card>
    </div>
  </s-flex>
</template>

<style lang="scss" scoped>
.tournament-teams {
  .title {
    margin: 0;
    font-size: 1.375rem;
  }

  .list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(14rem, 100%), 1fr));
    gap: 0.75rem;
  }

  .mine {
    box-shadow: inset 0 0 0 2px v-bind("themeVars.primaryColor");
  }

  .name,
  .player {
    overflow-wrap: anywhere;
  }

  .players {
    margin-top: 0.5rem;
  }
}
</style>
