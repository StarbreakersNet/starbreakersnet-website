<script lang="ts" setup>
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import type { CalendarSettings } from "@/types/Widget";

const settings = defineModel<CalendarSettings>("settings", { required: true });

function updateWeekNumbers(weekNumbers: boolean) {
  settings.value = { ...settings.value, weekNumbers };
}
</script>

<template>
  <s-form :model="settings" label-placement="top">
    <s-form-item label="Numéros de semaine">
      <s-switch :value="settings.weekNumbers" @update:value="updateWeekNumbers($event)" />
    </s-form-item>
  </s-form>
</template>
