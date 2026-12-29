<script lang="ts" setup>
import { IconLock, IconLockOpen, IconTrash, IconUser } from "@tabler/icons-vue";
import type { DropdownOption } from "naive-ui";
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import AdminTable from "@/components/AdminTable.vue";
import MemberAvatar from "@/components/MemberAvatar.vue";
import MemberStatusTag from "@/components/MemberStatusTag.vue";
import SButton from "@/components/c/sButton.vue";
import SSelect from "@/components/c/sSelect.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { useMemberActions } from "@/composables/useMemberActions";
import { useMembersStore } from "@/stores/members";
import { useRolesStore } from "@/stores/roles";
import { useUserStore } from "@/stores/user";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminRowAction } from "@/types/AdminRowAction";
import type { Member } from "@/types/Member";
import { formatDate, formatRelativeDate } from "@/utils/dateFormat";
import { renderIcon } from "@/utils/icons";
import { formatUserTag } from "@/utils/userTag";

const COLUMNS: AdminColumn[] = [
  {
    key: "username",
    title: "Membre",
    minWidth: 180,
    sortable: true,
    main: true,
    media: { width: "2rem", height: "2rem", round: true },
  },
  { key: "email", title: "Email", minWidth: 190, sortable: true },
  { key: "fullName", title: "Nom", width: 160, hidden: true },
  { key: "roleName", title: "Profil de droits", width: 130 },
  { key: "status", title: "État", width: 130, main: true },
  { key: "createdAt", title: "Inscription", width: 140, sortable: true },
  { key: "lastSignInAt", title: "Connexion", width: 130, sortable: true },
];

const router = useRouter();
const store = useMembersStore();
const roles = useRolesStore();
const user = useUserStore();
const memberActions = useMemberActions();
const { query, update } = useListQuery({
  search: "",
  view: "all",
  role: "",
  sort: "-createdAt",
  page: "1",
});

const loading = useLoader();
const selection = ref<string[]>([]);

const views = computed(() => [
  { value: "all", label: "Tous", count: store.counts?.all },
  { value: "roles", label: "Avec un profil de droits", count: store.counts?.roles },
  { value: "unconfirmed", label: "Email non confirmé", count: store.counts?.unconfirmed },
  { value: "disabled", label: "Désactivés", count: store.counts?.disabled },
]);

const roleOptions = computed(() => roles.roles.map(({ id, name }) => ({ value: id, label: name })));

const selectedMembers = computed(() =>
  store.members.filter(({ id }) => selection.value.includes(id))
);

async function refresh() {
  await Promise.all([
    store.load({ ...query.value, page: Number(query.value.page) }),
    store.loadCounts(),
  ]);
}

async function load() {
  await loading.run(refresh);
}

function getLink(member: Member) {
  return { name: "admin-member", params: { memberId: member.id } };
}

function getActions(member: Member): DropdownOption[] {
  return [
    { key: "open", label: "Ouvrir la fiche", icon: () => renderIcon(IconUser) },
    ...(memberActions.canDisable(member)
      ? [
          {
            key: "disable",
            label: member.disabled ? "Réactiver" : "Désactiver",
            icon: () => renderIcon(member.disabled ? IconLockOpen : IconLock),
          },
        ]
      : []),
    ...(memberActions.canRemove(member)
      ? [
          { key: "divider", type: "divider" },
          { key: "remove", label: "Supprimer", icon: () => renderIcon(IconTrash) },
        ]
      : []),
  ];
}

async function handleAction({ key, row: member }: AdminRowAction<Member>) {
  switch (key) {
    case "open":
      await router.push(getLink(member));
      break;
    case "disable":
      await memberActions.toggleDisabled([member]);
      await refresh();
      break;
    case "remove":
      await memberActions.remove(member);
      await refresh();
      break;
  }
}

async function disableSelection() {
  await memberActions.toggleDisabled(selectedMembers.value.filter(memberActions.canDisable));
  selection.value = [];
  await refresh();
}

watch(query, (value, previous) => {
  if (JSON.stringify(value) !== JSON.stringify(previous)) {
    selection.value = [];
    load();
  }
});

onMounted(async () => {
  await Promise.all([load(), user.can("roles") && roles.load()]);
});
</script>

<template>
  <admin-page title="Membres">
    <admin-table
      v-model:selection="selection"
      :columns="COLUMNS"
      :failed="store.failed"
      :loading="loading.loading"
      :page="Number(query.page)"
      :row-actions="getActions"
      :row-link="getLink"
      :rows="store.members"
      :search="query.search"
      :selectable="user.can('members.disable')"
      :sort="query.sort"
      :total="store.total"
      :view="query.view"
      :views="views"
      empty-text="Aucun membre ne correspond."
      search-placeholder="Pseudo, numéro, email ou nom"
      @action="handleAction($event)"
      @retried="load()"
      @update:page="update({ page: String($event) })"
      @update:search="update({ search: $event })"
      @update:sort="update({ sort: $event })"
      @update:view="update({ view: $event })">
      <template #filters>
        <s-select
          v-if="roleOptions.length"
          :options="roleOptions"
          :value="query.role || null"
          class="role-filter"
          clearable
          placeholder="Tous les profils"
          @update:value="update({ role: $event ?? '' })" />
        <s-skeleton v-else-if="user.can('roles')" class="role-filter" size="medium" />
      </template>
      <template #bulk>
        <s-button secondary size="small" @click="disableSelection()">Désactiver</s-button>
      </template>
      <template #cell-username="{ row }">
        <admin-record :phone-detail="row.email" :title="row.username" :to="getLink(row)">
          <template #media>
            <member-avatar :name="row.username" />
          </template>
          <template #extra>
            <span class="number">{{ formatUserTag(row.tag) }}</span>
          </template>
        </admin-record>
      </template>
      <template #cell-fullName="{ row }">
        {{ [row.firstName, row.lastName].filter(Boolean).join(" ") }}
      </template>
      <template #cell-status="{ row }">
        <member-status-tag :member="row" />
      </template>
      <template #cell-createdAt="{ row }">{{ formatDate(row.createdAt) }}</template>
      <template #cell-lastSignInAt="{ row }">
        {{ row.lastSignInAt ? formatRelativeDate(row.lastSignInAt) : "Jamais" }}
      </template>
    </admin-table>
  </admin-page>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.role-filter {
  width: 12rem;

  @media (max-width: variables.$sn-phone) {
    width: 100%;
  }
}

.number {
  @media (max-width: variables.$sn-phone) {
    display: none;
  }

  opacity: 0.6;
  font-variant-numeric: tabular-nums;
}
</style>
