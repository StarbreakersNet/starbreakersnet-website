<script lang="ts" setup>
import { IconLink } from "@tabler/icons-vue";
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import CalendarButton from "@/components/CalendarButton.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import SText from "@/components/c/sText.vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { useConfirm } from "@/composables/useConfirm";
import { useUserStore } from "@/stores/user";
import type { AgendaEvent, EventState } from "@/types/AgendaEvent";
import type { Tournament, TournamentTeam } from "@/types/Tournament";
import { getClosingDate, isComplete, isSolo } from "@/utils/tournament";

const {
  event,
  tournament,
  state,
  now,
  teams,
  saving = false,
} = defineProps<{
  event: AgendaEvent;
  tournament: Tournament;
  state: EventState;
  now: Date;
  /** Absentes tant qu'elles se chargent */
  teams?: TournamentTeam[];
  saving?: boolean;
}>();

const emit = defineEmits<{
  /** Sans nom en 1 contre 1 */
  teamCreated: [name: string];
  teamJoined: [code: string];
  playerRemoved: [playerId: number];
}>();

const TEAM_NAME_MAX = 30;

const user = useUserStore();
const route = useRoute();
const router = useRouter();
const message = useAppMessage();
const confirm = useConfirm();

const name = ref("");
// Donné par un lien d'invitation
const code = ref(String(route.query.equipe ?? ""));

const myTeam = computed(() => teams?.find(({ mine }) => mine));
const isOpen = computed(
  () => state === "upcoming" && !tournament.drawn && new Date(getClosingDate(event)) > now
);
const isFull = computed(() => tournament.teamCount >= tournament.teamsMax);

const status = computed(() => {
  if (!myTeam.value) {
    return "";
  }
  if (isSolo(tournament)) {
    return "Vous êtes inscrit.";
  }

  const missing = tournament.teamSize - (myTeam.value.players?.length ?? 0);
  const team = `Vous jouez dans l'équipe "${myTeam.value.name}".`;

  return missing > 0 ? `${team} Il manque ${missing} joueur${missing > 1 ? "s" : ""}.` : team;
});

function openLogin() {
  router.push({ query: { ...route.query, login: "1" } });
}

async function copyInvitation() {
  const link = `${window.location.origin}${route.path}?equipe=${myTeam.value!.code}`;

  try {
    await navigator.clipboard.writeText(link);
    message.success("Lien d'invitation copié");
  } catch {
    message.error(`Impossible de copier. Le code de l'équipe est ${myTeam.value!.code}`);
  }
}

function createTeam() {
  if (name.value.trim()) {
    emit("teamCreated", name.value.trim());
  }
}

function joinTeam() {
  if (code.value.trim()) {
    emit("teamJoined", code.value.trim());
  }
}

async function leave() {
  const { players } = myTeam.value!;
  const isLast = players?.length === 1;

  const confirmed = await confirm({
    title: isSolo(tournament) ? "Vous désinscrire ?" : "Quitter l'équipe ?",
    content:
      isLast && !isSolo(tournament)
        ? "Vous êtes seul dans cette équipe : elle sera supprimée."
        : "Votre place sera libérée.",
    action: isSolo(tournament) ? "Me désinscrire" : "Quitter",
    danger: true,
  });

  if (confirmed) {
    emit("playerRemoved", players!.find(({ mine }) => mine)!.id);
  }
}
</script>

<template>
  <s-flex v-if="state === 'upcoming' || state === 'ongoing'" :size="12" vertical>
    <s-skeleton v-if="user.infos.connected && !teams" size="medium" />
    <template v-else-if="myTeam">
      <s-text>{{ status }}</s-text>
      <s-button
        v-if="isOpen && !isSolo(tournament) && !isComplete(myTeam, tournament)"
        block
        type="primary"
        @click="copyInvitation()">
        <template #icon>
          <icon-link />
        </template>
        Copier le lien d'invitation
      </s-button>
      <s-button
        v-if="state === 'upcoming' && !tournament.drawn"
        :loading="saving"
        block
        secondary
        @click="leave()">
        {{ isSolo(tournament) ? "Se désinscrire" : "Quitter l'équipe" }}
      </s-button>
    </template>
    <s-text v-else-if="!isOpen">Les inscriptions sont closes.</s-text>
    <s-button v-else-if="!user.infos.connected" block type="primary" @click="openLogin()">
      Se connecter pour s'inscrire
    </s-button>
    <s-button
      v-else-if="isSolo(tournament)"
      :disabled="isFull"
      :loading="saving"
      block
      type="primary"
      @click="emit('teamCreated', '')">
      {{ isFull ? "Complet" : "S'inscrire" }}
    </s-button>
    <template v-else>
      <s-form v-if="!isFull" :model="{ name }" @submit="createTeam()">
        <s-form-item :show-feedback="false" label="Créer une équipe">
          <s-flex :size="8" :wrap="false" class="field">
            <s-input v-model:value="name" :maxlength="TEAM_NAME_MAX" placeholder="Son nom" />
            <s-button :disabled="!name.trim()" :loading="saving" attr-type="submit" type="primary">
              Créer
            </s-button>
          </s-flex>
        </s-form-item>
      </s-form>
      <s-form :model="{ code }" @submit="joinTeam()">
        <s-form-item :show-feedback="false" label="Rejoindre une équipe">
          <s-flex :size="8" :wrap="false" class="field">
            <s-input v-model:value="code" placeholder="Code d'invitation" />
            <s-button :disabled="!code.trim()" :loading="saving" attr-type="submit" secondary>
              Rejoindre
            </s-button>
          </s-flex>
        </s-form-item>
      </s-form>
    </template>
    <calendar-button :event="event" />
  </s-flex>
</template>

<style lang="scss" scoped>
.field {
  width: 100%;
}
</style>
