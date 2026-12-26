<script lang="ts" setup>
import { computed } from "vue";
import { DateTime } from "luxon";
import SDatePicker from "@/components/c/sDatePicker.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import type { CountdownSettings } from "@/types/Widget";

const settings = defineModel<CountdownSettings>("settings", { required: true });

// Le sélecteur de date travaille en millisecondes, le widget enregistre une date ISO
const targetMillis = computed(() => DateTime.fromISO(settings.value.target).toMillis());

function updateTitle(title: string) {
  settings.value = { ...settings.value, title };
}

function updateTarget(millis: number | null) {
  const target = millis === null ? null : DateTime.fromMillis(millis).toISO();

  if (target) {
    settings.value = { ...settings.value, target };
  }
}
</script>

<template>
  <s-form :model="settings" label-placement="top">
    <s-form-item label="Évènement">
      <s-input
        :maxlength="40"
        :value="settings.title"
        placeholder="Soirée jeux, anniversaire…"
        @update:value="updateTitle($event)" />
    </s-form-item>
    <s-form-item label="Date et heure">
      <s-date-picker
        :actions="['now', 'confirm']"
        :value="targetMillis"
        class="date-picker"
        format="d MMMM yyyy, HH:mm"
        type="datetime"
        @update:value="updateTarget($event)" />
    </s-form-item>
  </s-form>
</template>

<style lang="scss" scoped>
.date-picker {
  width: 100%;
}
</style>
