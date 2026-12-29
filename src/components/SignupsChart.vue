<script lang="ts" setup>
import { DateTime } from "luxon";
import { useThemeVars } from "naive-ui";
import { computed } from "vue";
import SFlex from "@/components/c/sFlex.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import STooltip from "@/components/c/sTooltip.vue";
import SText from "@/components/c/sText.vue";
import { APP_LOCALE } from "@/utils/locale";

const { weeks = [], loading = false } = defineProps<{
  loading?: boolean;
  /** De la plus ancienne à celle en cours */
  weeks?: { week: string; count: number }[];
}>();

const LABEL_STEP = 4;
const SKELETON_HEIGHTS = [40, 55, 50, 35, 45, 60, 55, 70, 60, 80, 75, 30];

const themeVars = useThemeVars();

const max = computed(() => Math.max(1, ...weeks.map(({ count }) => count)));

function formatWeek(week: string) {
  return DateTime.fromISO(week).setLocale(APP_LOCALE).toFormat("d LLL");
}

function countSignups(count: number) {
  return count > 1 ? `${count} inscriptions` : `${count} inscription`;
}

// En partant de la fin, pour que la semaine en cours soit toujours datée
function hasLabel(index: number) {
  return (weeks.length - 1 - index) % LABEL_STEP === 0;
}
</script>

<template>
  <s-flex v-if="loading" :size="12" :wrap="false" align="end" class="placeholder">
    <s-skeleton v-for="(height, index) in SKELETON_HEIGHTS" :key="index" :height="`${height}%`" />
  </s-flex>
  <ol v-else class="signups-chart">
    <s-tooltip v-for="({ week, count }, index) in weeks" :key="week">
      <template #trigger>
        <li class="week">
          <span class="track">
            <span v-if="count === max" class="top">{{ count }}</span>
            <span :style="{ height: `${(count / max) * 100}%` }" class="bar" />
          </span>
          <s-text class="date" depth="3">{{ hasLabel(index) ? formatWeek(week) : "" }}</s-text>
        </li>
      </template>
      Semaine du {{ formatWeek(week) }} : {{ countSignups(count) }}
    </s-tooltip>
  </ol>
</template>

<style lang="scss" scoped>
// Même hauteur que le graphique et ses dates
.placeholder {
  height: 10.5rem;
}

.signups-chart {
  display: flex;
  padding: 0;
  list-style: none;

  .week {
    flex: 1;
    min-width: 0;

    &:hover .bar {
      background: v-bind("themeVars.primaryColorHover");
    }
  }

  .track {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    height: 9rem;
    padding-top: 1.25rem;
    border-bottom: 1px solid v-bind("themeVars.dividerColor");
  }

  .top {
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1.25rem;
  }

  .bar {
    width: min(1.5rem, 100% - 4px);
    border-radius: 4px 4px 0 0;
    background: v-bind("themeVars.primaryColor");
  }

  .date {
    display: block;
    height: 1.5rem;
    margin: 0 -1rem;
    padding-top: 0.25rem;
    font-size: 0.8125rem;
    text-align: center;
    white-space: nowrap;
  }
}
</style>
