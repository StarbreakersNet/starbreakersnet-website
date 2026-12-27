<script lang="ts" setup>
import { IconCurrentLocation } from "@tabler/icons-vue";
import { computed, onBeforeUnmount, ref } from "vue";
import { useLoader } from "@/composables/useLoader";
import _ from "lodash";
import SButton from "@/components/c/sButton.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInputGroup from "@/components/c/sInputGroup.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSelect from "@/components/c/sSelect.vue";
import SText from "@/components/c/sText.vue";
import { locateDevice, searchCities } from "@/utils/weather";
import type { WeatherLocation, WeatherSettings } from "@/types/Widget";

const settings = defineModel<WeatherSettings>("settings", { required: true });

// Attente après la dernière frappe avant de chercher la ville
const SEARCH_DELAY = 300;

// Valeur de la liste pour la ville actuelle ; les résultats de la recherche ont leur position
const CURRENT = "current";

// La place manque pour le texte à côté du champ : l'icône seule, avec son infobulle
const isNarrow = window.matchMedia("(max-width: 480px)").matches;

const results = ref<WeatherLocation[]>([]);
const searching = useLoader();
const failed = ref(false);
const locating = useLoader();
const locateError = ref("");

const feedback = computed(() => {
  if (locateError.value) return locateError.value;

  return failed.value ? "Recherche indisponible, réessayez plus tard" : "";
});

const DEVICE_NAME = "Ma position";

function locationLabel(location: WeatherLocation) {
  return location.detail ? `${location.name}, ${location.detail}` : location.name;
}

const options = computed(() => [
  {
    label: settings.value.mode === "device" ? DEVICE_NAME : locationLabel(settings.value.location),
    value: CURRENT,
  },
  ...results.value.map((location, index) => ({
    label: locationLabel(location),
    value: String(index),
  })),
]);

async function searchNow(query: string) {
  try {
    results.value = await searching.run(() => searchCities(query));
    failed.value = false;
  } catch {
    failed.value = true;
  }
}

const searchLater = _.debounce(searchNow, SEARCH_DELAY);

function search(input: string) {
  const query = input.trim();

  if (query.length >= 2) {
    searchLater(query);
  } else {
    searchLater.cancel();
    results.value = [];
  }
}

function select(value: string) {
  const location = value === CURRENT ? null : results.value[Number(value)];

  if (location) {
    settings.value = { ...settings.value, mode: "city", location };
    results.value = [];
    locateError.value = "";
  }
}

async function locate() {
  locateError.value = "";

  try {
    const coordinates = await locating.run(locateDevice);
    settings.value = {
      ...settings.value,
      mode: "device",
      location: { name: DEVICE_NAME, detail: "", ...coordinates },
    };
  } catch (error) {
    const previous = settings.value.mode === "device" ? "la dernière position" : "la ville";
    locateError.value = `${(error as Error).message}, ${previous} reste affichée.`;
  }
}

function updateUnit(unit: WeatherSettings["unit"]) {
  settings.value = { ...settings.value, unit };
}

onBeforeUnmount(() => searchLater.cancel());
</script>

<template>
  <s-form :model="settings" label-placement="top">
    <s-form-item
      :feedback="feedback"
      :validation-status="failed || locateError ? 'error' : undefined"
      label="Ville">
      <s-input-group>
        <s-select
          :loading="searching.loading"
          :options="options"
          :value="CURRENT"
          filterable
          placeholder="Rechercher une ville"
          remote
          @search="search($event)"
          @update:value="select($event)" />
        <s-button
          :loading="locating.loading"
          :secondary="settings.mode !== 'device'"
          :type="settings.mode === 'device' ? 'primary' : 'default'"
          tooltip="Ma position"
          @click="locate()">
          <template #icon>
            <icon-current-location />
          </template>
          <template v-if="!isNarrow" #default>Ma position</template>
        </s-button>
      </s-input-group>
    </s-form-item>
    <s-form-item label="Unité">
      <s-radio-group :value="settings.unit" @update:value="updateUnit($event)">
        <s-radio-button value="celsius">°C</s-radio-button>
        <s-radio-button value="fahrenheit">°F</s-radio-button>
      </s-radio-group>
    </s-form-item>
    <s-text depth="3">
      Prévisions fournies par Open-Meteo. Ma position est arrondie à environ 1&nbsp;km.
    </s-text>
  </s-form>
</template>
