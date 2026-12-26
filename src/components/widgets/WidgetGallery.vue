<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconPlus } from "@tabler/icons-vue";
import { reactive } from "vue";
import GlassPanel from "@/components/GlassPanel.vue";
import HButton from "@/components/c/hButton.vue";
import HFlex from "@/components/c/hFlex.vue";
import HGrid from "@/components/c/hGrid.vue";
import HGridItem from "@/components/c/hGridItem.vue";
import HH2 from "@/components/c/hH2.vue";
import HCard from "@/components/c/hCard.vue";
import HRadioButton from "@/components/c/hRadioButton.vue";
import HRadioGroup from "@/components/c/hRadioGroup.vue";
import HTooltip from "@/components/c/hTooltip.vue";
import { WIDGET_DEFINITIONS, WIDGET_TYPES } from "@/models/WidgetDefinition";
import { WIDGET_SIZES } from "@/models/WidgetSize";
import type { NewWidget, WidgetSize, WidgetType } from "@/types/Widget";

// Galerie du mode édition, comme celle des widgets de macOS : un type, une taille, Ajouter.

const emit = defineEmits<{
  add: [widget: NewWidget];
}>();

const themeVars = useThemeVars();

// Une carte par colonne sur mobile, jusqu'à trois sur un grand écran
const COLUMNS = "1 620:2 900:3";

// Taille choisie pour chaque type, la taille par défaut au départ
const defaultSizes = WIDGET_TYPES.map(type => [type, WIDGET_DEFINITIONS[type].defaultSize]);

const selectedSizes = reactive(Object.fromEntries(defaultSizes) as Record<WidgetType, WidgetSize>);

function shapeStyle(size: WidgetSize) {
  const { w, h } = WIDGET_SIZES[size];

  return { width: `${w * 0.3125}rem`, height: `${h * 0.3125}rem` };
}
</script>

<template>
  <glass-panel class="gallery" tag="section" thickness="thick">
    <h-h2 class="title">Ajouter un widget</h-h2>
    <h-grid :cols="COLUMNS" :x-gap="12" :y-gap="12" responsive="self" role="list">
      <h-grid-item v-for="type in WIDGET_TYPES" :key="type" role="listitem">
        <h-card class="item" embedded size="small">
          <h-flex :size="10" class="tw:h-full" justify="space-between" vertical>
            <h-flex :size="12" :wrap="false">
              <div class="icon">
                <component :is="WIDGET_DEFINITIONS[type].icon" />
              </div>
              <div class="text">
                <span class="label">{{ WIDGET_DEFINITIONS[type].label }}</span>
                <span class="description">{{ WIDGET_DEFINITIONS[type].description }}</span>
              </div>
            </h-flex>
            <h-flex justify="space-between">
              <h-radio-group v-model:value="selectedSizes[type]">
                <h-radio-button
                  v-for="size in WIDGET_DEFINITIONS[type].sizes"
                  :key="size"
                  :value="size">
                  <h-tooltip>
                    <template #trigger>
                      <span :style="shapeStyle(size)" class="shape" />
                    </template>
                    {{ WIDGET_SIZES[size].label }}
                  </h-tooltip>
                  <span class="tw:sr-only">{{ WIDGET_SIZES[size].label }}</span>
                </h-radio-button>
              </h-radio-group>
              <h-button
                secondary
                size="small"
                @click="emit('add', { type, size: selectedSizes[type] })">
                <template #icon>
                  <icon-plus />
                </template>
                Ajouter
              </h-button>
            </h-flex>
          </h-flex>
        </h-card>
      </h-grid-item>
    </h-grid>
  </glass-panel>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.gallery {
  border-radius: 2.25rem;
  padding: 1.375rem 1.5rem 1.5rem;

  @media (max-width: variables.$sn-phone) {
    max-height: 56vh;
    padding: 1.25rem 1rem;
    border-radius: 1.875rem;
    overflow-y: auto;
  }
}

.title {
  margin-bottom: 0.875rem;
}

.item {
  height: 100%;
}

.icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.875rem;
  height: 2.875rem;
  border-radius: 0.9375rem;
  color: white;
  background: linear-gradient(155deg, #2fa98b, #0f6b57 62%);
  font-size: 1.4rem;
}

.text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;

  .label {
    font-weight: 700;
  }

  .description {
    font-size: 0.875rem;
    color: v-bind("themeVars.textColor3");
  }
}

.shape {
  display: inline-block;
  vertical-align: middle;
  border-radius: 0.1875rem;
  background: currentcolor;
}
</style>
