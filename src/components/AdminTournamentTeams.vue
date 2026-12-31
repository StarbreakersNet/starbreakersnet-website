<script lang="ts" setup>
import {
  IconArrowDown,
  IconArrowsShuffle,
  IconArrowUp,
  IconDots,
  IconTournament,
  IconTrash,
  IconUserMinus,
} from "@tabler/icons-vue";
import type { DropdownOption } from "naive-ui";
import { computed, ref, watch } from "vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SCheckbox from "@/components/c/sCheckbox.vue";
import SDropdown from "@/components/c/sDropdown.vue";
import SFlex from "@/components/c/sFlex.vue";
import SText from "@/components/c/sText.vue";
import type { Tournament, TournamentTeam } from "@/types/Tournament";
import { renderIcon } from "@/utils/icons";
import { moveItem } from "@/utils/moveItem";
import { shuffle } from "@/utils/shuffle";
import { isComplete, isSolo } from "@/utils/tournament";
import { formatUserTag } from "@/utils/userTag";

// Les équipes d'un tournoi avant son tirage : leur ordre est celui de l'arbre, de haut en bas
const {
  tournament,
  teams,
  busy = false,
} = defineProps<{
  tournament: Tournament;
  teams: TournamentTeam[];
  busy?: boolean;
}>();

const emit = defineEmits<{
  drawn: [teamIds: string[]];
  teamRemoved: [team: TournamentTeam];
  playerRemoved: [playerId: number];
}>();

const TEAMS_MIN = 2;
const REMOVE_TEAM = "team";

const order = ref<string[]>([]);
/** Équipes laissées hors de l'arbre */
const excluded = ref<string[]>([]);

const ordered = computed(() => order.value.flatMap(id => teams.find(team => team.id === id) ?? []));
const picked = computed(() => order.value.filter(id => !excluded.value.includes(id)));

function describePlayers({ players }: TournamentTeam) {
  const names = players?.map(({ username, tag }) => `${username}${formatUserTag(tag)}`).join(", ");

  return `${players?.length ?? 0} sur ${tournament.teamSize} : ${names}`;
}

function toggle(teamId: string, isPicked: boolean) {
  excluded.value = isPicked
    ? excluded.value.filter(id => id !== teamId)
    : [...excluded.value, teamId];
}

function move(from: number, to: number) {
  order.value = moveItem(order.value, from, to);
}

function shuffleTeams() {
  order.value = shuffle(order.value);
}

function getActions({ players }: TournamentTeam): DropdownOption[] {
  const removals = isSolo(tournament)
    ? []
    : (players ?? []).map(({ id, username }) => ({
        key: id,
        label: `Retirer ${username}`,
        icon: () => renderIcon(IconUserMinus),
      }));

  return [
    ...removals,
    {
      key: REMOVE_TEAM,
      label: isSolo(tournament) ? "Retirer du tournoi" : "Supprimer l'équipe",
      icon: () => renderIcon(IconTrash),
    },
  ];
}

function handleAction(key: string | number, team: TournamentTeam) {
  if (key === REMOVE_TEAM) {
    emit("teamRemoved", team);
  } else {
    emit("playerRemoved", Number(key));
  }
}

// L'ordre et les choix déjà faits restent quand la liste se met à jour
watch(
  () => teams,
  next => {
    const added = next.filter(({ id }) => !order.value.includes(id));

    order.value = [
      ...order.value.filter(id => next.some(team => team.id === id)),
      ...added.map(({ id }) => id),
    ];
    excluded.value = [
      ...excluded.value,
      ...added.filter(team => !isComplete(team, tournament)).map(({ id }) => id),
    ];
  },
  { immediate: true }
);
</script>

<template>
  <s-card :title="isSolo(tournament) ? 'Joueurs' : 'Équipes'" size="small">
    <s-text v-if="!teams.length" depth="3">Personne pour le moment.</s-text>
    <s-flex v-else :size="16" vertical>
      <s-text depth="3">
        L'ordre est celui de l'arbre, de haut en bas. Seuls les inscrits cochés jouent.
      </s-text>
      <s-flex
        v-for="(team, index) in ordered"
        :key="team.id"
        :size="12"
        :wrap="false"
        justify="space-between">
        <s-checkbox
          :checked="!excluded.includes(team.id)"
          class="team"
          @update:checked="toggle(team.id, $event)">
          <strong>{{ team.name }}</strong>
          <s-text v-if="!isSolo(tournament)" class="players" depth="3" tag="div">
            {{ describePlayers(team) }}
          </s-text>
        </s-checkbox>
        <s-flex :size="4" :wrap="false" class="moves">
          <s-button
            :disabled="index === 0"
            quaternary
            size="small"
            tooltip="Monter"
            @click="move(index, index - 1)">
            <template #icon>
              <icon-arrow-up />
            </template>
          </s-button>
          <s-button
            :disabled="index === ordered.length - 1"
            quaternary
            size="small"
            tooltip="Descendre"
            @click="move(index, index + 1)">
            <template #icon>
              <icon-arrow-down />
            </template>
          </s-button>
          <s-dropdown
            :options="getActions(team)"
            placement="bottom-end"
            trigger="click"
            @select="handleAction($event, team)">
            <s-button quaternary size="small">
              <template #icon>
                <icon-dots />
              </template>
            </s-button>
          </s-dropdown>
        </s-flex>
      </s-flex>
      <s-flex :size="8" wrap>
        <s-button secondary @click="shuffleTeams()">
          <template #icon>
            <icon-arrows-shuffle />
          </template>
          Tirer au sort
        </s-button>
        <s-button
          :disabled="picked.length < TEAMS_MIN"
          :loading="busy"
          type="primary"
          @click="emit('drawn', picked)">
          <template #icon>
            <icon-tournament />
          </template>
          Créer l'arbre ({{ picked.length }})
        </s-button>
      </s-flex>
    </s-flex>
  </s-card>
</template>

<style lang="scss" scoped>
.team {
  min-width: 0;
  overflow-wrap: anywhere;
}

.players {
  font-size: 0.8125rem;
}

.moves {
  flex: none;
}
</style>
