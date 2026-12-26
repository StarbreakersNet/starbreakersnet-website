<script lang="ts" setup>
import type { FormRules } from "naive-ui";
import { reactive, useTemplateRef, watch } from "vue";
import HButton from "@/components/c/hButton.vue";
import HFlex from "@/components/c/hFlex.vue";
import HForm from "@/components/c/hForm.vue";
import HFormItem from "@/components/c/hFormItem.vue";
import HInput from "@/components/c/hInput.vue";
import HModal from "@/components/c/hModal.vue";
import HText from "@/components/c/hText.vue";
import { useLoader } from "@/composables/useLoader";
import { useAuthStore } from "@/stores/auth";
import type { HFormInst } from "@/types/components/c/hForm";
import { currentPasswordRule } from "@/utils/validation";

const show = defineModel<boolean>("show", { required: true });

const auth = useAuthStore();

const formRef = useTemplateRef<HFormInst>("formRef");
const deleting = useLoader();
const form = reactive({ password: "" });
const rules: FormRules = { password: currentPasswordRule };

function close() {
  show.value = false;
}

async function isFormValid() {
  try {
    await formRef.value?.validate();
    return true;
  } catch {
    return false;
  }
}

async function handleDelete() {
  if (!deleting.loading && (await isFormValid())) {
    // Plus de session : AppLayout ramène à l'accueil depuis cette page protégée
    if (await deleting.run(() => auth.deleteAccount(form.password))) {
      close();
    }
  }
}

watch(show, () => {
  form.password = "";
});
</script>

<template>
  <h-modal
    v-model:show="show"
    preset="dialog"
    title="Supprimer mon compte"
    transform-origin="center"
    type="error">
    <template #default>
      <h-form ref="formRef" :model="form" :rules="rules" @submit="handleDelete()">
        <h-flex vertical>
          <h-text>
            Cette action est définitive : votre compte, votre profil et vos paramètres seront
            supprimés et ne pourront pas être récupérés. Saisissez votre mot de passe pour
            confirmer.
          </h-text>
          <h-form-item label="Mot de passe" path="password">
            <h-input
              v-model:value="form.password"
              :input-props="{ autocomplete: 'current-password' }"
              placeholder=""
              show-password-on="click"
              type="password" />
          </h-form-item>
          <h-flex class="choices" justify="end" wrap>
            <h-button secondary @click="close()">Annuler</h-button>
            <h-button :bordered="false" :loading="deleting.loading" attr-type="submit" type="error">
              Supprimer définitivement
            </h-button>
          </h-flex>
        </h-flex>
      </h-form>
    </template>
  </h-modal>
</template>

<style lang="scss" scoped>
.choices > * {
  flex: 1 1 auto;
}
</style>
