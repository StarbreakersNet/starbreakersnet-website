<script lang="ts" setup>
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-vue";
import type { DropdownOption } from "naive-ui";
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import AdminTable from "@/components/AdminTable.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import STag from "@/components/c/sTag.vue";
import SText from "@/components/c/sText.vue";
import { useConfirm } from "@/composables/useConfirm";
import { useListQuery } from "@/composables/useListQuery";
import { useLoader } from "@/composables/useLoader";
import { PERMISSION_OPTIONS } from "@/models/PermissionOption";
import { useRolesStore } from "@/stores/roles";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminRowAction } from "@/types/AdminRowAction";
import type { Role } from "@/types/Role";
import { renderIcon } from "@/utils/icons";
import { matchesSearch } from "@/utils/search";
import { sortRows } from "@/utils/sortRows";

const COLUMNS: AdminColumn[] = [
  { key: "name", title: "Profil", minWidth: 180, sortable: true, main: true },
  { key: "permissions", title: "Droits", minWidth: 380 },
  { key: "members", title: "Membres", width: 125, sortable: true, main: true },
];

const router = useRouter();
const store = useRolesStore();
const confirm = useConfirm();
const { query, update } = useListQuery({ search: "", sort: "" });

const loading = useLoader();
const saving = useLoader();

const rows = computed(() =>
  sortRows(
    store.roles.filter(({ name }) => matchesSearch(name, query.value.search)),
    query.value.sort
  )
);

function getLink(role: Role) {
  return { name: "admin-role", params: { roleId: role.id } };
}

function getLabels(role: Role) {
  return PERMISSION_OPTIONS.filter(({ value }) => role.permissions.includes(value)).map(
    ({ label }) => label
  );
}

function getActions(role: Role): DropdownOption[] {
  return role.editable
    ? [
        { key: "edit", label: "Modifier", icon: () => renderIcon(IconPencil) },
        {
          key: "remove",
          label: role.members ? "Supprimer (encore donné)" : "Supprimer",
          icon: () => renderIcon(IconTrash),
          disabled: role.members > 0,
        },
      ]
    : [];
}

async function removeRole(role: Role) {
  const confirmed = await confirm({
    title: `Supprimer le profil "${role.name}" ?`,
    content: "Il n'est donné à personne.",
    action: "Supprimer",
    danger: true,
  });

  if (confirmed) {
    await saving.run(() => store.remove(role));
  }
}

async function handleAction({ key, row: role }: AdminRowAction<Role>) {
  if (key === "remove") {
    await removeRole(role);
  } else {
    await router.push(getLink(role));
  }
}

function createRole() {
  router.push({ name: "admin-role-new" });
}

async function load() {
  await loading.run(store.load);
}

onMounted(load);
</script>

<template>
  <admin-page detail="Ce que chaque membre de l'équipe peut faire ici." title="Profils de droits">
    <template #actions>
      <s-button type="primary" @click="createRole()">
        <template #icon>
          <icon-plus />
        </template>
        Ajouter un profil
      </s-button>
    </template>
    <template #default>
      <admin-table
        :columns="COLUMNS"
        :failed="store.failed"
        :busy="saving.loading"
        :loading="loading.loading && !store.roles.length"
        :row-actions="getActions"
        :row-link="getLink"
        :rows="rows"
        :search="query.search"
        :sort="query.sort"
        empty-text="Aucun profil ici."
        search-placeholder="Nom"
        @action="handleAction($event)"
        @retried="load()"
        @update:search="update({ search: $event })"
        @update:sort="update({ sort: $event })">
        <template #cell-name="{ row }">
          <admin-record
            :phone-detail="row.fullAccess ? 'Tous les droits' : getLabels(row).join(', ')"
            :title="row.name"
            :to="getLink(row)" />
        </template>
        <template #cell-permissions="{ row }">
          <s-text v-if="row.fullAccess" depth="3">Tous, y compris ceux des futurs modules</s-text>
          <s-flex v-else :size="4" wrap>
            <s-tag v-for="label in getLabels(row)" :key="label" :bordered="false" size="small">
              {{ label }}
            </s-tag>
          </s-flex>
        </template>
      </admin-table>
    </template>
  </admin-page>
</template>
