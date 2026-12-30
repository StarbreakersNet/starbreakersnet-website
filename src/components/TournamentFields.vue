<script lang="ts" setup>
import { computed } from "vue";
import SDatePicker from "@/components/c/sDatePicker.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInputNumber from "@/components/c/sInputNumber.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import type { AgendaEvent } from "@/types/AgendaEvent";
import type { TournamentDraft } from "@/types/EventDraft";

// Réglages qui font d'un événement un tournoi, dans le formulaire de sa fiche
const tournament = defineModel<TournamentDraft | null>({ required: true });

const { event = undefined, dateFormat } = defineProps<{
  /** Absent pour un nouvel événement */
  event?: AgendaEvent;
  dateFormat: string;
}>();

// Alignés avec les contraintes de la table tournaments
const TEAM_SIZE_MAX = 10;
const TEAMS_MIN = 2;
const TEAMS_MAX = 32;

const hasTeams = computed(() => !!event?.tournament?.teamCount);
const hasRegistrations = computed(() => !event?.tournament && !!event?.registeredCount);

const switchLabel = computed(() => {
  if (hasTeams.value) {
    return "C'est un tournoi (figé : des équipes sont inscrites)";
  }
  return hasRegistrations.value
    ? "C'est un tournoi (impossible : il y a déjà des inscrits)"
    : "C'est un tournoi";
});

function toggle(isTournament: boolean) {
  tournament.value = isTournament ? { teamSize: 1, teamsMax: 8, closesAt: null } : null;
}

function change(changes: Partial<TournamentDraft>) {
  tournament.value = { ...tournament.value!, ...changes };
}
</script>

<template>
  <s-form-item :label="switchLabel" :show-feedback="!!tournament">
    <s-switch
      :disabled="hasTeams || hasRegistrations"
      :value="!!tournament"
      @update:value="toggle($event)" />
  </s-form-item>
  <template v-if="tournament">
    <s-form-item label="Joueurs par équipe (1 pour du 1 contre 1)">
      <s-input-number
        :disabled="hasTeams"
        :max="TEAM_SIZE_MAX"
        :min="1"
        :precision="0"
        :value="tournament.teamSize"
        class="full"
        @update:value="change({ teamSize: $event ?? 1 })" />
    </s-form-item>
    <s-form-item label="Nombre d'équipes au plus">
      <s-input-number
        :max="TEAMS_MAX"
        :min="Math.max(TEAMS_MIN, event?.tournament?.teamCount ?? 0)"
        :precision="0"
        :value="tournament.teamsMax"
        class="full"
        @update:value="change({ teamsMax: $event ?? TEAMS_MIN })" />
    </s-form-item>
    <s-form-item :show-feedback="false" label="Fin des inscriptions (facultative)">
      <s-date-picker
        :format="dateFormat"
        :value="tournament.closesAt"
        class="full"
        clearable
        placeholder="Au début de l'événement"
        type="datetime"
        @update:value="change({ closesAt: $event })" />
    </s-form-item>
  </template>
</template>

<style lang="scss" scoped>
.full {
  width: 100%;
}
</style>
