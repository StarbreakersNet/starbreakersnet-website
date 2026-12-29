<script lang="ts" setup>
import { IconLock, IconLockOpen, IconTrash } from "@tabler/icons-vue";
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import AdminLogTimeline from "@/components/AdminLogTimeline.vue";
import AdminPage from "@/components/AdminPage.vue";
import MemberAvatar from "@/components/MemberAvatar.vue";
import MemberStatusTag from "@/components/MemberStatusTag.vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SDescriptions from "@/components/c/sDescriptions.vue";
import SDescriptionsItem from "@/components/c/sDescriptionsItem.vue";
import SFlex from "@/components/c/sFlex.vue";
import SSelect from "@/components/c/sSelect.vue";
import STag from "@/components/c/sTag.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useMemberActions } from "@/composables/useMemberActions";
import { PERMISSION_OPTIONS } from "@/models/PermissionOption";
import { useMembersStore } from "@/stores/members";
import { useRolesStore } from "@/stores/roles";
import { useUserStore } from "@/stores/user";
import type { Member } from "@/types/Member";
import { formatDateTime } from "@/utils/dateFormat";
import { formatUserTag } from "@/utils/userTag";

const { memberId } = defineProps<{
  memberId: string;
}>();

const NO_ROLE = "";

const router = useRouter();
const members = useMembersStore();
const roles = useRolesStore();
const user = useUserStore();
const memberActions = useMemberActions();

const loading = useLoader();
const saving = useLoader();
const member = ref<Member | null>(null);

const role = computed(() => roles.roles.find(({ id }) => id === member.value?.roleId));

const canChangeRole = computed(
  () =>
    user.can("roles") &&
    memberId !== user.infos.me?.id &&
    !member.value?.disabled &&
    (!role.value || role.value.grantable)
);

const roleOptions = computed(() => [
  { value: NO_ROLE, label: "Aucun profil" },
  ...roles.roles.map(({ id, name, grantable }) => ({
    value: id,
    label: name,
    disabled: !grantable,
  })),
]);

const permissions = computed(() =>
  PERMISSION_OPTIONS.filter(
    ({ value }) => role.value?.fullAccess || role.value?.permissions.includes(value)
  ).map(({ label }) => label)
);

const roleHint = computed(() => {
  if (memberId === user.infos.me?.id) {
    return "Personne ne change son propre profil.";
  }
  return member.value?.roleId
    ? "Retirez ce profil pour pouvoir désactiver ou supprimer le compte."
    : "Sans profil, ce membre n'a pas accès à l'administration.";
});

async function load() {
  const [found] = await Promise.all([
    members.fetchOne(memberId),
    user.can("roles") && !roles.roles.length && roles.load(),
  ]);

  member.value = found;
}

async function changeRole(roleId: string) {
  await saving.run(() =>
    members.setRole(
      member.value!,
      roles.roles.find(({ id }) => id === roleId)
    )
  );
}

async function removeMember() {
  if (await memberActions.remove(member.value!)) {
    await router.replace({ name: "admin-members" });
  }
}

watch(
  () => memberId,
  () => loading.run(load)
);
onMounted(() => loading.run(load));
</script>

<template>
  <admin-page
    :detail="member ? `Membre ${formatUserTag(member.tag)}` : ''"
    :title="member?.username ?? 'Membre'">
    <template v-if="member" #media>
      <member-avatar :name="member.username" :size="44" />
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
      <div v-else-if="member" class="columns">
        <s-flex :size="16" vertical>
          <s-card size="small" title="Informations">
            <s-descriptions
              :column="1"
              :label-style="{ display: 'inline-block', width: '10rem', opacity: 0.65 }"
              label-placement="left"
              separator="">
              <s-descriptions-item label="Pseudo">
                {{ member.username }}{{ formatUserTag(member.tag) }}
              </s-descriptions-item>
              <s-descriptions-item label="Nom">
                {{
                  [member.firstName, member.lastName].filter(Boolean).join(" ") || "Non renseigné"
                }}
              </s-descriptions-item>
              <s-descriptions-item label="Email">{{ member.email }}</s-descriptions-item>
              <s-descriptions-item label="Email confirmé">
                {{ member.confirmed ? "Oui" : "Non" }}
              </s-descriptions-item>
              <s-descriptions-item label="Inscription">
                {{ formatDateTime(member.createdAt) }}
              </s-descriptions-item>
              <s-descriptions-item label="Dernière connexion">
                {{ member.lastSignInAt ? formatDateTime(member.lastSignInAt) : "Jamais" }}
              </s-descriptions-item>
            </s-descriptions>
          </s-card>
          <s-card v-if="user.can('log')" size="small" title="Historique">
            <admin-log-timeline :key="saving.count" :query="{ target: memberId }" />
          </s-card>
        </s-flex>
        <s-card size="small" title="Profil de droits">
          <s-flex :size="10" vertical>
            <s-select
              v-if="user.can('roles')"
              :disabled="!canChangeRole"
              :loading="saving.loading"
              :options="roleOptions"
              :value="member.roleId ?? NO_ROLE"
              @update:value="changeRole($event)" />
            <s-text v-else>{{ member.roleName ?? "Aucun profil" }}</s-text>
            <s-flex v-if="permissions.length" :size="4" wrap>
              <s-tag v-for="label in permissions" :key="label" :bordered="false" size="small">
                {{ label }}
              </s-tag>
            </s-flex>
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

.hint {
  font-size: 0.8125rem;
}
</style>
