<script lang="ts" setup>
import { IconLock, IconLockOpen, IconTrash } from "@tabler/icons-vue";
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import MemberAvatar from "@/components/MemberAvatar.vue";
import MemberStatusTag from "@/components/MemberStatusTag.vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SDescriptions from "@/components/c/sDescriptions.vue";
import SDescriptionsItem from "@/components/c/sDescriptionsItem.vue";
import SFlex from "@/components/c/sFlex.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useMemberActions } from "@/composables/useMemberActions";
import { useMembersStore } from "@/stores/members";
import type { Member } from "@/types/Member";
import { formatDateTime } from "@/utils/dateFormat";
import { formatUserTag } from "@/utils/userTag";

const { memberId } = defineProps<{
  memberId: string;
}>();

const router = useRouter();
const members = useMembersStore();
const memberActions = useMemberActions();

const loading = useLoader();
const member = ref<Member | null>(null);

const infos = computed(() => {
  const {
    username,
    tag = 0,
    firstName,
    lastName,
    email,
    confirmed,
    createdAt,
    lastSignInAt,
  } = member.value ?? {};

  return {
    "Pseudo": `${username}${formatUserTag(tag)}`,
    "Nom": [firstName, lastName].filter(Boolean).join(" ") || "Non renseigné",
    "Email": email,
    "Email confirmé": confirmed ? "Oui" : "Non",
    "Inscription": createdAt && formatDateTime(createdAt),
    "Dernière connexion": lastSignInAt ? formatDateTime(lastSignInAt) : "Jamais",
  };
});

const roleHint = computed(() =>
  member.value?.roleId
    ? "Un compte avec un profil ne peut être ni désactivé ni supprimé."
    : "Sans profil, ce membre n'a pas accès à l'administration."
);

async function load() {
  member.value = await members.fetchOne(memberId);
}

async function removeMember() {
  if (await memberActions.remove(member.value!)) {
    await router.replace({ name: "admin-members" });
  }
}

onMounted(() => loading.run(load));
</script>

<template>
  <admin-page
    :detail="member ? `Membre ${formatUserTag(member.tag)}` : ''"
    :loading="loading.loading"
    :title="member?.username ?? 'Membre'">
    <template #media>
      <member-avatar v-if="member" :name="member.username" :size="44" />
      <s-skeleton v-else-if="loading.loading" circle class="avatar" height="44px" />
    </template>
    <template v-if="member" #extra>
      <member-status-tag :member="member" />
    </template>
    <template v-if="member" #actions>
      <s-button
        v-if="memberActions.canDisable(member)"
        secondary
        @click="memberActions.toggleDisabled([member])">
        <template #icon>
          <icon-lock-open v-if="member.disabled" />
          <icon-lock v-else />
        </template>
        {{ member.disabled ? "Réactiver" : "Désactiver" }}
      </s-button>
      <s-button v-if="memberActions.canRemove(member)" secondary @click="removeMember()">
        <template #icon>
          <icon-trash />
        </template>
        Supprimer
      </s-button>
    </template>
    <template #default>
      <s-alert v-if="!member && !loading.loading" type="warning">
        <template #default>Ce membre n'existe pas, ou plus.</template>
      </s-alert>
      <div v-else class="columns">
        <s-card size="small" title="Informations">
          <s-descriptions
            :column="1"
            :label-style="{ display: 'inline-block', width: '10rem', opacity: 0.65 }"
            label-placement="left"
            separator="">
            <s-descriptions-item v-for="(value, label) in infos" :key="label" :label="label">
              <s-skeleton v-if="loading.loading" class="info" text width="9rem" />
              <template v-else>{{ value }}</template>
            </s-descriptions-item>
          </s-descriptions>
        </s-card>
        <s-card size="small" title="Profil de droits">
          <s-skeleton v-if="loading.loading" size="medium" />
          <s-flex v-else-if="member" :size="10" vertical>
            <s-text>{{ member.roleName ?? "Aucun profil" }}</s-text>
            <s-text class="hint" depth="3">{{ roleHint }}</s-text>
          </s-flex>
        </s-card>
      </div>
    </template>
  </admin-page>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20rem;
  gap: 1rem;
  align-items: start;

  @media (max-width: variables.$sn-tablet) {
    grid-template-columns: minmax(0, 1fr);
  }
}

.info {
  display: inline-block;
}

.avatar {
  flex: none;
}

.hint {
  font-size: 0.8125rem;
}
</style>
