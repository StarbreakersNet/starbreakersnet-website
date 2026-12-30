<script lang="ts" setup>
import { IconCalendarPlus } from "@tabler/icons-vue";
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import SText from "@/components/c/sText.vue";
import { useUserStore } from "@/stores/user";
import type { AgendaEvent, EventState } from "@/types/AgendaEvent";
import type { EventMember } from "@/types/EventMember";
import { createCalendarFile } from "@/utils/calendarFile";
import { isFull } from "@/utils/eventSeats";
import { saveFile } from "@/utils/saveFile";

const {
  event,
  state,
  members,
  saving = false,
} = defineProps<{
  event: AgendaEvent;
  state: EventState;
  /** Absents tant qu'ils se chargent */
  members?: EventMember[];
  saving?: boolean;
}>();

const emit = defineEmits<{
  registered: [];
  unregistered: [];
}>();

const user = useUserStore();
const route = useRoute();
const router = useRouter();

const mine = computed(() => members?.find(member => member.mine));

const status = computed(() => {
  if (!mine.value?.waiting) {
    return "Votre place est réservée.";
  }

  const rank = members!.filter(({ waiting }) => waiting).indexOf(mine.value) + 1;

  return `Vous êtes en liste d'attente, en position ${rank}. Une place qui se libère vous revient toute seule.`;
});

function openLogin() {
  router.push({ query: { ...route.query, login: "1" } });
}

function addToCalendar() {
  saveFile(createCalendarFile(event, `${window.location.origin}${route.path}`));
}
</script>

<template>
  <s-flex v-if="state === 'upcoming' || state === 'ongoing'" :size="10" vertical>
    <template v-if="state === 'upcoming'">
      <s-button v-if="!user.infos.connected" block type="primary" @click="openLogin()">
        Se connecter pour s'inscrire
      </s-button>
      <s-skeleton v-else-if="!members" size="medium" />
      <template v-else-if="mine">
        <s-text>{{ status }}</s-text>
        <s-button :loading="saving" block secondary @click="emit('unregistered')">
          Se désinscrire
        </s-button>
      </template>
      <s-button v-else :loading="saving" block type="primary" @click="emit('registered')">
        {{ isFull(event) ? "Rejoindre la liste d'attente" : "S'inscrire" }}
      </s-button>
    </template>
    <s-button block quaternary @click="addToCalendar()">
      <template #icon>
        <icon-calendar-plus />
      </template>
      Ajouter à mon agenda
    </s-button>
  </s-flex>
</template>
