<script lang="ts" setup>
import { IconPlus } from "@tabler/icons-vue";
import { reactive } from "vue";
import HButton from "@/components/c/hButton.vue";
import HFlex from "@/components/c/hFlex.vue";
import HGrid from "@/components/c/hGrid.vue";
import HGridItem from "@/components/c/hGridItem.vue";
import { WIDGET_DEFINITIONS, WIDGET_TYPES } from "@/models/WidgetDefinition";
import { WIDGET_SIZES } from "@/models/WidgetSize";
import type { NewWidget, WidgetSize, WidgetType } from "@/types/Widget";

// Galerie du mode édition, comme celle des widgets de macOS : un type, une taille, Ajouter.

const emit = defineEmits<{
  add: [widget: NewWidget];
}>();

// Une carte par colonne sur mobile, jusqu'à trois sur un grand écran
const COLUMNS = "1 620:2 900:3";

// Taille choisie pour chaque type, la taille par défaut au départ
const defaultSizes = WIDGET_TYPES.map(type => [type, WIDGET_DEFINITIONS[type].defaultSize]);

const selectedSizes = reactive(Object.fromEntries(defaultSizes) as Record<WidgetType, WidgetSize>);

function shapeStyle(size: WidgetSize) {
  const { w, h } = WIDGET_SIZES[size];

  return { width: `${w * 5}px`, height: `${h * 5}px` };
}
</script>

<template>
  <section aria-label="Ajouter un widget" class="gallery glass glass--thick">
    <h2 class="title">Ajouter un widget</h2>
    <h-grid :cols="COLUMNS" :x-gap="12" :y-gap="12" responsive="self" role="list">
      <h-grid-item v-for="type in WIDGET_TYPES" :key="type" role="listitem">
        <h-flex :size="10" class="item" justify="space-between" vertical>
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
            <h-flex :size="6" aria-label="Taille" role="radiogroup">
              <h-button
                v-for="size in WIDGET_DEFINITIONS[type].sizes"
                :key="size"
                :aria-checked="selectedSizes[type] === size"
                :aria-label="WIDGET_SIZES[size].label"
                :class="{ selected: selectedSizes[type] === size }"
                :quaternary="selectedSizes[type] !== size"
                :secondary="selectedSizes[type] === size"
                :title="WIDGET_SIZES[size].label"
                class="size"
                role="radio"
                size="small"
                @click="selectedSizes[type] = size">
                <span :style="shapeStyle(size)" class="shape" />
              </h-button>
            </h-flex>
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
      </h-grid-item>
    </h-grid>
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.gallery {
  border-radius: 36px;
  padding: 22px 24px 24px;

  @media (max-width: variables.$sn-phone) {
    max-height: 56vh;
    padding: 20px 16px;
    border-radius: 30px;
    overflow-y: auto;
  }
}

.title {
  margin-bottom: 14px;
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.item {
  height: 100%;
  padding: 12px;
  border-radius: 24px;
  background: var(--button-color-2);
}

.icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 15px;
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
    color: var(--text-color-3);
  }
}

// Taille choisie : bouton rempli ; les autres, transparents (quaternary)
.size {
  width: 44px;
  padding: 0;
  border-radius: 14px;

  .shape {
    border-radius: 3px;
    background: var(--text-color-3);
  }

  &.selected .shape {
    background: var(--text-color-1);
  }
}
</style>
