<script lang="ts" setup>
import { computed } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SModal from "@/components/c/sModal.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import { WIDGET_DEFINITIONS } from "@/models/WidgetDefinition";
import { WIDGET_SIZES } from "@/models/WidgetSize";
import { WIDGET_COMPONENTS } from "@/components/widgets/registry";
import { useWidgetsStore } from "@/stores/widgets";
import type { WidgetSize } from "@/types/Widget";

// Réglages d'un widget, appliqués en direct (comme sur macOS) : pas de bouton Enregistrer
const { widgetId = null } = defineProps<{
  widgetId?: string | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

const store = useWidgetsStore();

const widget = computed(() => {
  const found = store.widgets.find(item => item.id === widgetId);

  return found ?? null;
});

const definition = computed(() => (widget.value ? WIDGET_DEFINITIONS[widget.value.type] : null));

const form = computed(() => (widget.value ? WIDGET_COMPONENTS[widget.value.type].settings : null));

const sizeOptions = computed(() => {
  const sizes = definition.value?.sizes ?? [];

  return sizes.map(size => ({ value: size, label: WIDGET_SIZES[size].label }));
});

function updateSettings(settings: unknown) {
  if (widget.value) {
    store.updateSettings(widget.value.id, settings as typeof widget.value.settings);
  }
}

function updateSize(size: WidgetSize) {
  if (widget.value) {
    // Taille choisie à la main : plus d'agrandissement automatique
    store.stopGrowing();
    store.resize(widget.value.id, size);
  }
}

function handleUpdateShow(show: boolean) {
  if (!show) {
    emit("close");
  }
}
</script>

<template>
  <s-modal
    :show="!!widget"
    class="widget-settings"
    preset="card"
    @update:show="handleUpdateShow($event)">
    <template #header>
      <s-flex size="small">
        <component v-if="definition" :is="definition.icon" />
        {{ definition?.label }}
      </s-flex>
    </template>
    <template v-if="widget && form" #default>
      <s-form-item v-if="sizeOptions.length > 1" label="Taille" label-placement="top">
        <s-radio-group :value="widget.size" @update:value="updateSize($event)">
          <s-radio-button v-for="option in sizeOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </s-radio-button>
        </s-radio-group>
      </s-form-item>
      <component :is="form" :settings="widget.settings" @update:settings="updateSettings($event)" />
    </template>
    <template #footer>
      <s-flex justify="end">
        <s-button type="primary" @click="emit('close')">Terminé</s-button>
      </s-flex>
    </template>
  </s-modal>
</template>

<style lang="scss">
.widget-settings {
  width: min(35rem, calc(100vw - 2rem));
}
</style>
