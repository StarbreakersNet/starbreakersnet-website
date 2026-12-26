<script lang="ts" setup>
import { computed } from "vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSelect from "@/components/c/sSelect.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import { localTimezone, timezoneCity } from "@/utils/timezone";
import type { ClockSettings } from "@/types/Widget";

const settings = defineModel<ClockSettings>("settings", { required: true });

// Valeur de la liste pour "Heure de l'appareil", enregistrée comme fuseau null
const DEVICE_TIMEZONE = "device";

// Intl.supportedValuesOf (ES2022) absent des types du projet, ciblés ES2020
const intl = Intl as unknown as { supportedValuesOf?: (key: string) => string[] };
const timezones = intl.supportedValuesOf?.("timeZone") ?? [];

const timezoneOptions = [
  { label: "Heure de l'appareil", value: DEVICE_TIMEZONE },
  ...timezones.map(zone => ({ label: zone.replace(/_/g, " "), value: zone })),
];

const labelPlaceholder = computed(() => {
  const timezone = settings.value.timezone ?? localTimezone();

  return timezoneCity(timezone);
});

function update(patch: Partial<ClockSettings>) {
  settings.value = { ...settings.value, ...patch };
}

function updateTimezone(value: string) {
  const timezone = value === DEVICE_TIMEZONE ? null : value;

  update({ timezone });
}
</script>

<template>
  <s-form :model="settings" label-placement="top">
    <s-form-item label="Style">
      <s-radio-group :value="settings.style" @update:value="update({ style: $event })">
        <s-radio-button value="analog">À aiguilles</s-radio-button>
        <s-radio-button value="digital">En chiffres</s-radio-button>
      </s-radio-group>
    </s-form-item>
    <s-form-item label="Secondes">
      <s-switch :value="settings.seconds" @update:value="update({ seconds: $event })" />
    </s-form-item>
    <s-form-item label="Fuseau horaire">
      <s-select
        :options="timezoneOptions"
        :value="settings.timezone ?? DEVICE_TIMEZONE"
        filterable
        @update:value="updateTimezone($event)" />
    </s-form-item>
    <s-form-item label="Nom affiché">
      <s-input
        :maxlength="40"
        :placeholder="labelPlaceholder"
        :value="settings.label"
        clearable
        @update:value="update({ label: $event })" />
    </s-form-item>
  </s-form>
</template>
