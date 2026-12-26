<script lang="ts" setup>
import type { FormRules } from "naive-ui";
import { reactive, useTemplateRef, watch } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SModal from "@/components/c/sModal.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useAuthStore } from "@/stores/auth";
import type { SFormInst } from "@/types/components/c/sForm";
import { currentPasswordRule } from "@/utils/validation";

const show = defineModel<boolean>("show", { required: true });

const auth = useAuthStore();

const formRef = useTemplateRef<SFormInst>("formRef");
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
  <s-modal
    v-model:show="show"
    preset="dialog"
    title="Supprimer mon compte"
    transform-origin="center"
    type="error">
    <template #default>
      <s-form ref="formRef" :model="form" :rules="rules" @submit="handleDelete()">
        <s-flex vertical>
          <s-text>
            Cette action est définitive : votre compte, votre profil et vos paramètres seront
            supprimés et ne pourront pas être récupérés. Saisissez votre mot de passe pour
            confirmer.
          </s-text>
          <s-form-item label="Mot de passe" path="password">
            <s-input
              v-model:value="form.password"
              :input-props="{ autocomplete: 'current-password' }"
              placeholder=""
              show-password-on="click"
              type="password" />
          </s-form-item>
          <s-flex class="choices" justify="end" wrap>
            <s-button secondary @click="close()">Annuler</s-button>
            <s-button :bordered="false" :loading="deleting.loading" attr-type="submit" type="error">
              Supprimer définitivement
            </s-button>
          </s-flex>
        </s-flex>
      </s-form>
    </template>
  </s-modal>
</template>

<style lang="scss" scoped>
.choices > * {
  flex: 1 1 auto;
}
</style>
