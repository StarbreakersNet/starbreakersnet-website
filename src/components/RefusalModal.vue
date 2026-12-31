<script lang="ts" setup>
import type { FormRules } from "naive-ui";
import { ref, useTemplateRef, watch } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SModal from "@/components/c/sModal.vue";
import type { SFormInst } from "@/types/components/c/sForm";

const show = defineModel<boolean>("show", { required: true });

const {
  title,
  action,
  loading = false,
} = defineProps<{
  title: string;
  action: string;
  loading?: boolean;
}>();

const emit = defineEmits<{
  confirmed: [refusal: string];
}>();

const REFUSAL_MAX = 300;

const formRef = useTemplateRef<SFormInst>("formRef");
const form = ref({ refusal: "" });

const rules: FormRules = {
  refusal: { required: true, whitespace: true, trigger: ["input", "blur"], message: "Requis" },
};

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    emit("confirmed", form.value.refusal.trim());
  } catch {
    // Le champ montre déjà son erreur
  }
}

watch(show, () => {
  form.value = { refusal: "" };
});
</script>

<template>
  <s-modal
    v-model:show="show"
    :title="title"
    preset="dialog"
    transform-origin="center"
    type="warning">
    <template #default>
      <s-form ref="formRef" :model="form" :rules="rules" @submit="handleSubmit()">
        <s-form-item label="Motif, montré à son auteur" path="refusal">
          <s-input
            v-model:value="form.refusal"
            :autosize="{ minRows: 3, maxRows: 6 }"
            :maxlength="REFUSAL_MAX"
            placeholder=""
            show-count
            type="textarea" />
        </s-form-item>
        <s-flex justify="end">
          <s-button secondary @click="show = false">Annuler</s-button>
          <s-button :loading="loading" attr-type="submit" type="error">{{ action }}</s-button>
        </s-flex>
      </s-form>
    </template>
  </s-modal>
</template>
