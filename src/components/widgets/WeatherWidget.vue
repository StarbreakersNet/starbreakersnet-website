<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconCurrentLocation } from "@tabler/icons-vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { DateTime } from "luxon";
import SLi from "@/components/c/sLi.vue";
import SP from "@/components/c/sP.vue";
import SUl from "@/components/c/sUl.vue";
import { describeWeather, fetchForecast, type Forecast } from "@/utils/weather";
import type { WeatherSettings, WidgetSize } from "@/types/Widget";

const { settings, size } = defineProps<{
  settings: WeatherSettings;
  size: WidgetSize;
}>();

const themeVars = useThemeVars();

const REFRESH_INTERVAL = 15 * 60 * 1000;

const forecast = ref<Forecast | null>(null);
const failed = ref(false);

async function load() {
  try {
    forecast.value = await fetchForecast(settings);
    failed.value = false;
  } catch {
    failed.value = true;
  }
}

// Autre ville ou autre unité : prévisions effacées puis rechargées
function reload() {
  forecast.value = null;
  load();
}

function degrees(value: number) {
  return `${Math.round(value)}°`;
}

const current = computed(() => {
  const value = forecast.value;
  const today = value?.days[0];

  return value
    ? {
        temperature: degrees(value.temperature),
        ...describeWeather(value.code, value.isDay),
        max: today ? degrees(today.max) : "",
        min: today ? degrees(today.min) : "",
      }
    : null;
});

const status = computed(() => (failed.value ? "Météo indisponible" : "Chargement…"));

function dayLabel(isoDate: string) {
  const weekday = DateTime.fromISO(isoDate).setLocale("fr").toFormat("ccc");

  return weekday.replace(".", "");
}

// Jours suivants (5), pour la taille moyenne
const days = computed(() => {
  const next = forecast.value?.days.slice(1, 6) ?? [];

  return next.map(day => ({
    ...day,
    ...describeWeather(day.code),
    label: dayLabel(day.date),
    max: degrees(day.max),
    min: degrees(day.min),
  }));
});

const location = computed(() => {
  const { latitude, longitude } = settings.location;

  return [latitude, longitude, settings.unit];
});

watch(location, reload, { immediate: true });

const timer = setInterval(load, REFRESH_INTERVAL);

onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <div :class="size" class="weather">
    <section class="now">
      <header class="place">
        <span class="name">{{ settings.location.name }}</span>
        <icon-current-location class="arrow" />
      </header>
      <template v-if="current">
        <span class="temperature">{{ current.temperature }}</span>
        <footer class="condition">
          <component :is="current.icon" class="icon" />
          <span class="label">{{ current.label }}</span>
          <span class="range">H : {{ current.max }} B : {{ current.min }}</span>
        </footer>
      </template>
      <s-p v-else class="status">{{ status }}</s-p>
    </section>
    <s-ul v-if="size === 'medium' && days.length" class="days">
      <s-li v-for="day in days" :key="day.date" class="day">
        <span class="day-label">{{ day.label }}</span>
        <component :is="day.icon" class="icon" />
        <span class="day-max">{{ day.max }}</span>
        <span class="day-min">{{ day.min }}</span>
      </s-li>
    </s-ul>
  </div>
</template>

<style lang="scss" scoped>
// Tailles relatives à la hauteur du widget (cqh) : le contenu tient toujours, sans ascenseur
.weather {
  display: flex;
  gap: 6cqh;
  width: 100%;
  height: 100%;
  padding: 9cqh 10cqh;
  line-height: 1.15;
}

.now {
  display: flex;
  flex: none;
  flex-direction: column;
  min-width: 0;

  .small & {
    flex: 1;
  }
}

.place {
  display: flex;
  align-items: center;
  gap: 0.35em;
  font-size: 8.5cqh;
  font-weight: 700;

  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .arrow {
    flex: none;
    font-size: 0.65em;
  }
}

.temperature {
  margin-top: 0.1em;
  font-size: 28cqh;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.04em;
  line-height: 1;
}

.condition {
  display: flex;
  flex-direction: column;
  margin-top: auto;
  font-size: 8cqh;
  font-weight: 600;

  .icon {
    margin-bottom: 0.25em;
    font-size: 1.4em;
  }

  .label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .range {
    color: v-bind("themeVars.textColor3");
    font-weight: 500;
  }
}

.status {
  margin-top: auto;
  font-size: 8cqh;
  line-height: inherit;
  color: v-bind("themeVars.textColor3");
}

.days {
  display: flex;
  flex: 1;
  justify-content: space-between;
  min-width: 0;
  padding: 0 0 0 6cqh;
  border-left: 1px solid v-bind("themeVars.dividerColor");
  list-style: none;
}

.day {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  font-size: 8.5cqh;
  line-height: inherit;
  font-weight: 600;

  .day-label {
    color: v-bind("themeVars.textColor3");
    text-transform: capitalize;
  }

  .icon {
    font-size: 1.5em;
  }

  .day-min {
    color: v-bind("themeVars.textColor3");
    font-weight: 500;
  }
}
</style>
