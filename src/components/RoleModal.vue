<script lang="ts" setup>
import type { FormRules } from "naive-ui";
import { ref, useTemplateRef, watch } from "vue";
import SButton from "@/components/c/sButton.vue";
import SCheckbox from "@/components/c/sCheckbox.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SModal from "@/components/c/sModal.vue";
import { useLoader } from "@/composables/useLoader";
import { PERMISSION_OPTIONS, type PermissionOption } from "@/models/PermissionOption";
import { useRolesStore } from "@/stores/roles";
import { useUserStore } from "@/stores/user";
import type { SFormInst } from "@/types/components/c/sForm";
import type { Role, RoleDraft } from "@/types/Role";

const show = defineModel<boolean>("show", { required: true });

const { role } = defineProps<{
  /** Absent pour un nouveau profil */
  role?: Role;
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

const roles = useRolesStore();
const user = useUserStore();

const formRef = useTemplateRef<SFormInst>("formRef");
const saving = useLoader();
const draft = ref<RoleDraft>({ name: "", permissions: [] });

function close() {
  show.value = false;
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
    if (await saving.run(() => roles.save(role?.id ?? null, draft.value))) {
      close();
    }
  }
}

watch(show, () => {
  draft.value = { name: role?.name ?? "", permissions: [...(role?.permissions ?? [])] };
});
</script>

<template>
  <s-modal
    v-model:show="show"
    :show-icon="false"
    :title="role ? 'Modifier le profil' : 'Nouveau profil'"
    preset="dialog"
    transform-origin="center">
    <template #default>
      <s-form ref="formRef" :model="draft" :rules="rules" @submit="handleSubmit()">
        <s-form-item label="Nom" path="name">
          <s-input
            v-model:value="draft.name"
            :maxlength="NAME_MAX_LENGTH"
            placeholder="Rédaction" />
        </s-form-item>
        <s-form-item label="Droits">
          <s-flex :size="10" vertical>
            <s-checkbox
              v-for="option in PERMISSION_OPTIONS"
              :key="option.value"
              :checked="draft.permissions.includes(option.value)"
              :disabled="!user.can(option.value)"
              @update:checked="togglePermission(option, $event)">
              {{ option.label }}
            </s-checkbox>
          </s-flex>
        </s-form-item>
        <s-flex justify="end" wrap>
          <s-button secondary @click="close()">Annuler</s-button>
          <s-button :loading="saving.loading" attr-type="submit" type="primary">
            Enregistrer
          </s-button>
        </s-flex>
      </s-form>
    </template>
  </s-modal>
</template>
