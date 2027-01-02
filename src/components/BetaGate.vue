<script lang="ts" setup>
import { computed, onMounted, reactive, ref, useTemplateRef } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SH1 from "@/components/c/sH1.vue";
import SInput from "@/components/c/sInput.vue";
import SP from "@/components/c/sP.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";
import { useLoader } from "@/composables/useLoader";
import { useBetaStore } from "@/stores/beta";

const emit = defineEmits<{
  submitted: [];
  refused: [];
}>();

const SITE_URL = "https://starbreakers.net";

const beta = useBetaStore();

const inputRef = useTemplateRef<InstanceType<typeof SInput>>("inputRef");
const form = reactive({ password: "" });
const isWrong = ref(false);
const unlocking = useLoader();

const feedback = computed(() => (isWrong.value ? "Ce n'est pas le bon mot de passe" : undefined));

async function handleSubmit() {
  if (form.password && !unlocking.loading) {
    isWrong.value = false;
    emit("submitted");

    const result = await unlocking.run(() => beta.unlock(form.password));

    isWrong.value = result === "refused";
    if (result !== "ok") {
      emit("refused");
      inputRef.value?.select();
    }
  }
}

onMounted(() => inputRef.value?.focus());
</script>

<template>
  <s-theme-provider class="beta-gate" tag="main" theme="dark">
    <s-h1 class="title">La beta est en coulisses</s-h1>
    <s-p class="description">
      Le mot de passe, ou direction
      <s-button :href="SITE_URL" link>le site public</s-button>
    </s-p>
    <s-form :model="form" @submit="handleSubmit()">
      <s-flex :size="12" :wrap="false" align="start">
        <s-form-item
          :feedback
          :show-label="false"
          :validation-status="isWrong ? 'error' : undefined"
          class="field">
          <s-input
            ref="inputRef"
            v-model:value="form.password"
            :input-props="{ autocomplete: 'off', name: 'beta-password' }"
            placeholder="Mot de passe"
            show-password-on="click"
            type="password"
            @update:value="isWrong = false" />
        </s-form-item>
        <s-button :loading="unlocking.loading" attr-type="submit" type="primary">Entrer</s-button>
      </s-flex>
    </s-form>
  </s-theme-provider>
</template>

<style lang="scss" scoped>
.beta-gate {
  width: min(26rem, 100vw - 2.75rem);
  text-align: center;

  .title {
    font-size: clamp(1.75rem, 3.3vw, 2.5rem);
  }

  .description {
    margin: 0.5rem 0 1.5rem;
  }

  .field {
    flex: 1;
    text-align: start;
  }
}
</style>
