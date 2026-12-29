<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconPlus } from "@tabler/icons-vue";
import { reactive } from "vue";
import GlassPanel from "@/components/GlassPanel.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SGrid from "@/components/c/sGrid.vue";
import SGridItem from "@/components/c/sGridItem.vue";
import SH2 from "@/components/c/sH2.vue";
import SCard from "@/components/c/sCard.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import STooltip from "@/components/c/sTooltip.vue";
import { BUILT_IN_APPS } from "@/models/AppItem";
import { WIDGET_DEFINITIONS, WIDGET_TYPES } from "@/models/WidgetDefinition";
import { WIDGET_SIZES } from "@/models/WidgetSize";
import type { NewWidget, WidgetSize, WidgetType } from "@/types/Widget";

// Galerie du mode édition, comme celle des widgets de macOS : un type, une taille, Ajouter.

const emit = defineEmits<{
  add: [widget: NewWidget];
}>();

const themeVars = useThemeVars();

const burohApp = BUILT_IN_APPS.find(app => app.id === "buroh")!;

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
    <s-h2 class="title">Ajouter un widget</s-h2>
    <s-grid :cols="COLUMNS" :x-gap="12" :y-gap="12" responsive="self" role="list">
      <s-grid-item v-for="type in WIDGET_TYPES" :key="type" role="listitem">
        <s-card class="item" embedded size="small">
          <s-flex :size="10" class="tw:h-full" justify="space-between" vertical>
            <s-flex :size="12" :wrap="false">
              <div class="icon">
                <component :is="WIDGET_DEFINITIONS[type].icon" />
              </div>
              <div class="text">
                <span class="label">{{ WIDGET_DEFINITIONS[type].label }}</span>
                <span class="description">{{ WIDGET_DEFINITIONS[type].description }}</span>
              </div>
            </s-flex>
            <s-flex justify="space-between">
              <s-radio-group v-model:value="selectedSizes[type]">
                <s-radio-button
                  v-for="size in WIDGET_DEFINITIONS[type].sizes"
                  :key="size"
                  :value="size">
                  <s-tooltip>
                    <template #trigger>
                      <span :style="shapeStyle(size)" class="shape" />
                    </template>
                    {{ WIDGET_SIZES[size].label }}
                  </s-tooltip>
                  <span class="tw:sr-only">{{ WIDGET_SIZES[size].label }}</span>
                </s-radio-button>
              </s-radio-group>
              <s-button
                secondary
                size="small"
                @click="emit('add', { type, size: selectedSizes[type] })">
                <template #icon>
                  <icon-plus />
                </template>
                Ajouter
              </s-button>
            </s-flex>
          </s-flex>
        </s-card>
      </s-grid-item>
    </s-grid>
  </glass-panel>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.gallery {
  border-radius: 2.25rem;
  padding: 1.375rem 1.5rem 1.5rem;

  @media (max-width: variables.$sn-phone) {
    max-height: 56svh;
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
  background: linear-gradient(155deg, v-bind("burohApp.highlight"), v-bind("burohApp.color") 62%);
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
