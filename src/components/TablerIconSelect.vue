<script lang="ts" setup>
import type { SelectOption } from "naive-ui";
import { computed, h, ref } from "vue";
import TablerIcon from "@/components/TablerIcon.vue";
import SFlex from "@/components/c/sFlex.vue";
import SSelect from "@/components/c/sSelect.vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { useLoader } from "@/composables/useLoader";
import type { IconDrawing } from "@/types/IconDrawing";
import { loadTablerIcons, searchIcons } from "@/utils/tablerIcons";

const icon = defineModel<IconDrawing>({ required: true });

const { suggestions } = defineProps<{
  /** Noms proposés avant toute recherche */
  suggestions: string[];
}>();

const message = useAppMessage();

const loading = useLoader();
const icons = ref<IconDrawing[]>([]);
const search = ref("");

const results = computed(() =>
  search.value.trim()
    ? searchIcons(icons.value, search.value)
    : icons.value.filter(({ name }) => suggestions.includes(name))
);

const options = computed(() => {
  const isListed = results.value.some(({ name }) => name === icon.value.name);
  const listed = isListed || search.value ? results.value : [icon.value, ...results.value];

  return listed.map(({ name }) => ({ value: name, label: name }));
});

function findIcon(name: string) {
  return name === icon.value.name ? icon.value : icons.value.find(item => item.name === name);
}

function renderLabel(option: SelectOption) {
  const drawing = findIcon(String(option.value));

  return h(SFlex, { size: 10, wrap: false }, () => [
    drawing && h(TablerIcon, { icon: drawing }),
    h("span", String(option.label)),
  ]);
}

async function loadIcons() {
  try {
    icons.value = await loadTablerIcons();
  } catch {
    message.error("Impossible de charger les icônes");
  }
}

async function handleShow(show: boolean) {
  search.value = "";
  if (show && !icons.value.length) {
    await loading.run(loadIcons);
  }
}

function chooseIcon(name: string) {
  icon.value = findIcon(name) ?? icon.value;
}
</script>

<template>
  <s-select
    :loading="loading.loading"
    :options="options"
    :render-label="renderLabel"
    :value="icon.name"
    filterable
    remote
    @search="search = $event"
    @update:show="handleShow($event)"
    @update:value="chooseIcon($event)">
    <template #empty>Aucune icône à ce nom</template>
  </s-select>
</template>
