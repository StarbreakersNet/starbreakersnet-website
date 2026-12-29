<script lang="ts" setup>
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-vue";
import { onMounted, ref } from "vue";
import AdminList from "@/components/AdminList.vue";
import RoleModal from "@/components/RoleModal.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SP from "@/components/c/sP.vue";
import SPopconfirm from "@/components/c/sPopconfirm.vue";
import STag from "@/components/c/sTag.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { PERMISSION_OPTIONS } from "@/models/PermissionOption";
import { useRolesStore } from "@/stores/roles";
import type { Role } from "@/types/Role";

const store = useRolesStore();

const loading = useLoader();
const deleting = useLoader();
const showModal = ref(false);
const editedRole = ref<Role>();

async function load() {
  await loading.run(store.load);
}

function getLabels(role: Role) {
  return PERMISSION_OPTIONS.filter(({ value }) => role.permissions.includes(value)).map(
    ({ label }) => label
  );
}

function countMembers({ members }: Role) {
  if (members === 0) {
    return "Donné à personne";
  }
  return members === 1 ? "1 membre" : `${members} membres`;
}

function openModal(role?: Role) {
  editedRole.value = role;
  showModal.value = true;
}

onMounted(load);
</script>

<template>
  <section class="admin-roles-view">
    <s-flex :size="[24, 12]" class="head" justify="space-between" wrap>
      <s-p class="intro" depth="3">
        Un profil est une liste de droits à donner à des membres, depuis l'onglet Membres.
      </s-p>
      <s-button type="primary" @click="openModal()">
        <template #icon>
          <icon-plus />
        </template>
        Ajouter un profil
      </s-button>
    </s-flex>
    <admin-list
      :empty="!store.roles.length"
      :failed="store.failed"
      :loading="loading.loading"
      empty-text="Aucun profil pour l'instant."
      @retried="load()">
      <s-card v-for="role in store.roles" :key="role.id" size="small">
        <s-flex :size="[24, 12]" justify="space-between" wrap>
          <s-flex :size="8" class="summary" vertical>
            <s-text>
              <s-text class="name" strong>{{ role.name }}</s-text>
              <s-text class="count" depth="3">{{ countMembers(role) }}</s-text>
            </s-text>
            <s-text v-if="role.fullAccess" depth="3">
              Tous les droits, y compris ceux des prochaines versions.
            </s-text>
            <s-text v-else-if="!role.permissions.length" depth="3">Aucun droit.</s-text>
            <s-flex v-else :size="6" wrap>
              <s-tag
                v-for="label in getLabels(role)"
                :key="label"
                :bordered="false"
                round
                size="small">
                {{ label }}
              </s-tag>
            </s-flex>
          </s-flex>
          <s-flex v-if="role.editable" :size="4">
            <s-button circle quaternary size="small" tooltip="Modifier" @click="openModal(role)">
              <template #icon>
                <icon-pencil />
              </template>
            </s-button>
            <s-button
              v-if="role.members"
              circle
              disabled
              quaternary
              size="small"
              tooltip="Retirez d'abord ce profil à ses membres">
              <template #icon>
                <icon-trash />
              </template>
            </s-button>
            <s-popconfirm
              v-else
              :positive-button-props="{ type: 'error' }"
              negative-text="Annuler"
              positive-text="Supprimer"
              @positive-click="deleting.run(() => store.remove(role))">
              <template #trigger>
                <s-button :disabled="deleting.loading" circle quaternary size="small">
                  <template #icon>
                    <icon-trash />
                  </template>
                </s-button>
              </template>
              Supprimer le profil "{{ role.name }}" ?
            </s-popconfirm>
          </s-flex>
        </s-flex>
      </s-card>
    </admin-list>
    <role-modal v-model:show="showModal" :role="editedRole" />
  </section>
</template>

<style lang="scss" scoped>
.admin-roles-view {
  .head {
    margin-bottom: 1.25rem;
  }

  .intro {
    flex: 1 1 20rem;
    margin: 0;
  }

  .summary {
    flex: 1 1 18rem;
    min-width: 0;
  }

  .name {
    margin-right: 0.75rem;
    font-size: 1.125rem;
  }
}
</style>
