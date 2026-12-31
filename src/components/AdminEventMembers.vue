<script lang="ts" setup>
import { IconUserMinus } from "@tabler/icons-vue";
import { computed, onMounted, ref } from "vue";
import AdminRecord from "@/components/AdminRecord.vue";
import MemberAvatar from "@/components/MemberAvatar.vue";
import RecordSkeleton from "@/components/RecordSkeleton.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import STag from "@/components/c/sTag.vue";
import SText from "@/components/c/sText.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useLoader } from "@/composables/useLoader";
import { useAdminEventsStore } from "@/stores/adminEvents";
import { useEventsStore } from "@/stores/events";
import { useUserStore } from "@/stores/user";
import type { AgendaEvent } from "@/types/AgendaEvent";
import type { EventMember } from "@/types/EventMember";
import { formatUserTag } from "@/utils/userTag";

const { event } = defineProps<{
  event: AgendaEvent;
}>();

const user = useUserStore();
const agenda = useEventsStore();
const adminEvents = useAdminEventsStore();
const confirm = useConfirm();

const loading = useLoader();
const removing = useLoader();

const members = ref<EventMember[]>([]);

const title = computed(() =>
  event.seats === null
    ? `Inscrits (${event.registeredCount})`
    : `Inscrits (${event.registeredCount} / ${event.seats})`
);

function getName({ username, tag }: EventMember) {
  return `${username} ${formatUserTag(tag)}`;
}

function getLink({ memberId }: EventMember) {
  return memberId && user.can("members.read")
    ? { name: "admin-member", params: { memberId } }
    : undefined;
}

async function load() {
  members.value = (await agenda.fetchMembers(event.id)) ?? [];
}

async function removeMember(member: EventMember) {
  const confirmed = await confirm({
    title: "Retirer cet inscrit ?",
    content: `${getName(member)} perd sa place, mais peut se réinscrire.`,
    action: "Retirer",
    danger: true,
  });

  if (confirmed && member.memberId) {
    await removing.run(async () => {
      await adminEvents.removeMember(event, member.memberId!);
      await load();
    });
  }
}

onMounted(() => loading.run(load));
</script>

<template>
  <s-card :title="title" size="small">
    <s-flex v-if="loading.loading" :size="14" vertical>
      <record-skeleton
        v-for="index in 3"
        :key="index"
        :index="index"
        :media="{ width: '2rem', height: '2rem', round: true }" />
    </s-flex>
    <s-text v-else-if="!members.length" depth="3">Personne pour le moment.</s-text>
    <s-flex v-else :size="14" vertical>
      <s-flex
        v-for="member in members"
        :key="getName(member)"
        :wrap="false"
        justify="space-between">
        <admin-record :title="getName(member)" :to="getLink(member)">
          <template #media>
            <member-avatar :name="member.username" />
          </template>
          <template v-if="member.waiting" #extra>
            <s-tag :bordered="false" size="small" type="warning">En attente</s-tag>
          </template>
        </admin-record>
        <s-button
          :disabled="removing.loading"
          quaternary
          size="small"
          tooltip="Retirer"
          @click="removeMember(member)">
          <template #icon>
            <icon-user-minus />
          </template>
        </s-button>
      </s-flex>
    </s-flex>
  </s-card>
</template>
