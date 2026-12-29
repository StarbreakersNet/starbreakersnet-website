<script lang="ts" setup>
import _ from "lodash";
import type { FormRules } from "naive-ui";
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useRouter } from "vue-router";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import CardSkeleton from "@/components/CardSkeleton.vue";
import FormActions from "@/components/FormActions.vue";
import MemberAvatar from "@/components/MemberAvatar.vue";
import RecordSkeleton from "@/components/RecordSkeleton.vue";
import SAlert from "@/components/c/sAlert.vue";
import SCard from "@/components/c/sCard.vue";
import SCheckbox from "@/components/c/sCheckbox.vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useUnsavedChanges } from "@/composables/useUnsavedChanges";
import {
  PERMISSION_GROUPS,
  PERMISSION_OPTIONS,
  type PermissionOption,
} from "@/models/PermissionOption";
import { useMembersStore } from "@/stores/members";
import { useRolesStore } from "@/stores/roles";
import { useUserStore } from "@/stores/user";
import type { SFormInst } from "@/types/components/c/sForm";
import type { Member } from "@/types/Member";
import type { Role, RoleDraft } from "@/types/Role";
import { formatUserTag } from "@/utils/userTag";

const { roleId = "" } = defineProps<{
  /** Absent pour un nouveau profil */
  roleId?: string;
}>();

// Aligné avec la table roles (supabase/migrations)
const NAME_MAX_LENGTH = 40;

const rules: FormRules = {
  name: {
    required: true,
    whitespace: true,
    trigger: ["input", "blur"],
    message: "Un nom est requis",
  },
};

const router = useRouter();
const roles = useRolesStore();
const members = useMembersStore();
const user = useUserStore();

const formRef = useTemplateRef<SFormInst>("formRef");

const loading = useLoader();
const saving = useLoader();
const holders = ref<Member[]>([]);

const loadingHolders = useLoader();

// Une mise à jour en arrière-plan n'efface pas ce qui est déjà affiché
const isLoading = computed(() => loading.loading && !!roleId && !role.value);
const role = computed(() => roles.roles.find(({ id }) => id === roleId));
const isMissing = computed(() => !!roleId && !role.value && !loading.loading);
const isLocked = computed(() => !!role.value && !role.value.editable);

const draft = ref<RoleDraft>(createDraft(role.value));
const savedDraft = ref<RoleDraft>(createDraft(role.value));

const hasChanges = computed(
  () =>
    draft.value.name !== savedDraft.value.name ||
    !_.isEqual([...draft.value.permissions].sort(), [...savedDraft.value.permissions].sort())
);

function createDraft(source?: Role): RoleDraft {
  return { name: source?.name ?? "", permissions: [...(source?.permissions ?? [])] };
}

function resetDraft() {
  draft.value = createDraft(role.value);
  savedDraft.value = createDraft(role.value);
  formRef.value?.restoreValidation();
}

function hasPermission({ value }: PermissionOption) {
  return !!role.value?.fullAccess || draft.value.permissions.includes(value);
}

// Un droit entraîne celui dont il dépend, et disparaît avec lui
function togglePermission({ value, requires }: PermissionOption, checked: boolean) {
  const { permissions } = draft.value;
  const removed = PERMISSION_OPTIONS.filter(
    option => option.value === value || option.requires === value
  ).map(option => option.value);

  draft.value.permissions = checked
    ? [...new Set([...permissions, value, ...(requires ? [requires] : [])])]
    : permissions.filter(permission => !removed.includes(permission));
}

async function load() {
  await roles.load();
  if (!hasChanges.value) {
    resetDraft();
  }
}

async function loadHolders() {
  if (roleId && user.can("members.read")) {
    holders.value = await members.search({ role: roleId });
  }
}

async function isFormValid() {
  try {
    await formRef.value?.validate();
    return true;
  } catch {
    return false;
  }
}

async function handleSubmit() {
  if (!saving.loading && (await isFormValid())) {
    const savedId = await saving.run(() => roles.save(roleId || null, draft.value));

    if (savedId) {
      savedDraft.value = _.cloneDeep(draft.value);
    }
    if (savedId && !roleId) {
      await router.replace({ name: "admin-role", params: { roleId: savedId } });
    }
  }
}

useUnsavedChanges(() => hasChanges.value);

onMounted(() => Promise.all([loading.run(load), loadingHolders.run(loadHolders)]));
</script>

<template>
  <admin-page
    :title="roleId ? (role?.name ?? 'Profil') : 'Nouveau profil de droits'"
    :loading="isLoading"
    sticky>
    <template v-if="!isLocked && !isMissing" #actions>
      <form-actions
        :changed="hasChanges"
        :saving="saving.loading"
        @canceled="resetDraft()"
        @saved="handleSubmit()" />
    </template>
    <template #default>
      <s-alert v-if="isMissing" type="warning">
        <template #default>Ce profil n'existe pas, ou plus.</template>
      </s-alert>
      <div v-else class="columns">
        <s-flex v-if="isLoading" :size="16" vertical>
          <card-skeleton :fields="1" />
          <card-skeleton v-for="group in PERMISSION_GROUPS" :key="group.label" />
        </s-flex>
        <s-form
          v-else
          ref="formRef"
          :disabled="isLocked"
          :model="draft"
          :rules="rules"
          @submit="handleSubmit()">
          <s-flex :size="16" vertical>
            <s-alert v-if="isLocked" type="info">
              <template #default>
                {{
                  role?.fullAccess
                    ? "Ce profil a tous les droits, y compris ceux des futurs modules. Il ne se modifie pas."
                    : "Vous ne pouvez pas modifier ce profil : c'est le vôtre, ou il a plus de droits que vous."
                }}
              </template>
            </s-alert>
            <s-card size="small">
              <s-form-item :show-feedback="!isLocked" label="Nom" path="name">
                <s-input
                  v-model:value="draft.name"
                  :maxlength="NAME_MAX_LENGTH"
                  placeholder="Rédaction" />
              </s-form-item>
            </s-card>
            <s-card
              v-for="group in PERMISSION_GROUPS"
              :key="group.label"
              :title="group.label"
              size="small">
              <s-flex :size="14" vertical>
                <s-checkbox
                  v-for="option in group.options"
                  :key="option.value"
                  :checked="hasPermission(option)"
                  :disabled="isLocked || !user.can(option.value)"
                  @update:checked="togglePermission(option, $event)">
                  <span class="permission">{{ option.label }}</span>
                  <s-text class="permission-detail" depth="3" tag="div">{{ option.detail }}</s-text>
                </s-checkbox>
              </s-flex>
            </s-card>
          </s-flex>
        </s-form>
        <s-card v-if="roleId && user.can('members.read')" size="small" title="Donné à">
          <s-flex v-if="loadingHolders.loading" :size="12" vertical>
            <record-skeleton
              v-for="index in 3"
              :key="index"
              :index="index"
              :media="{ width: '2rem', height: '2rem', round: true }"
              detailed />
          </s-flex>
          <s-flex v-else-if="holders.length" :size="12" vertical>
            <admin-record
              v-for="member in holders"
              :key="member.id"
              :detail="member.email"
              :title="`${member.username}${formatUserTag(member.tag)}`"
              :to="{ name: 'admin-member', params: { memberId: member.id } }">
              <template #media>
                <member-avatar :name="member.username" />
              </template>
            </admin-record>
          </s-flex>
          <s-empty
            v-else
            :show-icon="false"
            description="Personne. Un profil se donne depuis la fiche d'un membre." />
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

.permission {
  font-weight: 600;
}

.permission-detail {
  font-size: 0.8125rem;
}
</style>
