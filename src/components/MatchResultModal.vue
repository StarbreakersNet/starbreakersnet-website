<script lang="ts" setup>
import { computed, ref, watch } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInputNumber from "@/components/c/sInputNumber.vue";
import SModal from "@/components/c/sModal.vue";
import SRadio from "@/components/c/sRadio.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SText from "@/components/c/sText.vue";
import type { MatchResult, TournamentMatch, TournamentTeam } from "@/types/Tournament";
import { getMatchSides } from "@/utils/tournament";

// Saisie du résultat d'un match : un score, ou un forfait
const show = defineModel<boolean>("show", { required: true });

const {
  match,
  teams,
  loading = false,
} = defineProps<{
  match: TournamentMatch;
  teams: TournamentTeam[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  saved: [result: MatchResult];
}>();

// Aligné avec les contraintes de la table tournament_matches
const SCORE_MAX = 999;

const kind = ref<"score" | "forfeit">("score");
const form = ref<MatchResult>(readResult());

const sides = computed(() => getMatchSides(match, teams));
const isTie = computed(() => form.value.scoreA !== null && form.value.scoreA === form.value.scoreB);
const canSave = computed(() => {
  const { scoreA, scoreB, winner } = form.value;

  return kind.value === "forfeit" ? !!winner : scoreA !== null && scoreB !== null && !isTie.value;
});

function readResult(): MatchResult {
  const { scoreA, scoreB, winner } = match;

  return { scoreA, scoreB, winner };
}

function handleSubmit() {
  const { scoreA, scoreB, winner } = form.value;

  if (canSave.value) {
    emit(
      "saved",
      kind.value === "forfeit"
        ? { scoreA: null, scoreB: null, winner }
        : { scoreA, scoreB, winner: null }
    );
  }
}

function clear() {
  emit("saved", { scoreA: null, scoreB: null, winner: null });
}

watch(
  show,
  () => {
    if (show.value) {
      form.value = readResult();
      kind.value = match.winner && match.scoreA === null ? "forfeit" : "score";
    }
  },
  { immediate: true }
);
</script>

<template>
  <s-modal v-model:show="show" preset="dialog" title="Résultat du match" transform-origin="center">
    <template #default>
      <s-form :model="form" @submit="handleSubmit()">
        <s-form-item :show-label="false">
          <s-radio-group v-model:value="kind">
            <s-radio-button value="score">Score</s-radio-button>
            <s-radio-button value="forfeit">Forfait</s-radio-button>
          </s-radio-group>
        </s-form-item>
        <template v-if="kind === 'score'">
          <s-form-item :label="sides[0]?.name">
            <s-input-number
              v-model:value="form.scoreA"
              :max="SCORE_MAX"
              :min="0"
              :precision="0"
              class="score"
              placeholder="" />
          </s-form-item>
          <s-form-item :label="sides[1]?.name">
            <s-input-number
              v-model:value="form.scoreB"
              :max="SCORE_MAX"
              :min="0"
              :precision="0"
              class="score"
              placeholder="" />
            <template v-if="isTie" #feedback>
              <s-text type="warning">
                Il faut un gagnant : les scores ne peuvent pas être égaux.
              </s-text>
            </template>
          </s-form-item>
        </template>
        <s-form-item v-else label="Qui gagne par forfait ?">
          <s-radio-group v-model:value="form.winner">
            <s-flex vertical>
              <s-radio v-for="{ side, name } in sides" :key="side" :value="side">
                {{ name }}
              </s-radio>
            </s-flex>
          </s-radio-group>
        </s-form-item>
        <s-flex justify="end">
          <s-button v-if="match.winner" :disabled="loading" secondary @click="clear()">
            Effacer
          </s-button>
          <s-button :disabled="!canSave" :loading="loading" attr-type="submit" type="primary">
            Enregistrer
          </s-button>
        </s-flex>
      </s-form>
    </template>
  </s-modal>
</template>

<style lang="scss" scoped>
.score {
  width: 100%;
}
</style>
