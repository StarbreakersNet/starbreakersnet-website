<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { DateTime } from "luxon";
import { localTimezone, timezoneCity } from "@/utils/timezone";
import type { ClockSettings, WidgetSize } from "@/types/Widget";

const { settings, size } = defineProps<{
  settings: ClockSettings;
  size: WidgetSize;
}>();

const themeVars = useThemeVars();

// Heure courante, rafraîchie chaque seconde (ou chaque minute sans trotteuse), calée sur le début
// de la seconde ou de la minute
const now = ref(DateTime.now());
let timer: ReturnType<typeof setTimeout> | undefined;

function tick() {
  clearTimeout(timer);
  now.value = DateTime.now();

  const step = settings.seconds ? 1000 : 60000;
  const untilNextStep = step - (Date.now() % step);

  timer = setTimeout(tick, untilNextStep);
}

const zoned = computed(() => {
  const time = now.value.setLocale("fr");

  return settings.timezone ? time.setZone(settings.timezone) : time;
});

const label = computed(() => {
  const custom = settings.label.trim();

  return custom || timezoneCity(settings.timezone ?? localTimezone());
});

const time = computed(() => {
  const format = settings.seconds ? "HH:mm:ss" : "HH:mm";

  return zoned.value.toFormat(format);
});

const date = computed(() => zoned.value.toFormat("cccc d LLLL"));

// Décalage avec l'heure de l'appareil, affiché pour un autre fuseau : "+6 h", "−9 h 30"
function formatOffset(difference: number) {
  const sign = difference > 0 ? "+" : "−";
  const hours = Math.floor(Math.abs(difference) / 60);
  const minutes = Math.abs(difference) % 60;

  let text = `${sign}${hours} h`;

  if (minutes > 0) {
    text += ` ${minutes}`;
  }

  if (difference === 0) {
    text = "Même heure";
  }

  return text;
}

const offset = computed(() => {
  const difference = zoned.value.offset - now.value.offset;

  return settings.timezone ? formatOffset(difference) : "";
});

// Angles des aiguilles, en degrés depuis midi
const angles = computed(() => {
  const { hour, minute, second } = zoned.value;
  const secondsShift = settings.seconds ? second * 0.1 : 0;

  return {
    hour: (hour % 12) * 30 + minute * 0.5,
    minute: minute * 6 + secondsShift,
    second: second * 6,
  };
});

const marks = Array.from({ length: 12 }, (_, index) => index * 30);

// Premier tic au montage, puis à chaque changement de rythme (avec ou sans trotteuse)
watch(() => settings.seconds, tick, { immediate: true });

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div :class="[settings.style, size]" class="clock">
    <svg
      v-if="settings.style === 'analog'"
      :aria-label="`${time}, ${label}`"
      class="face"
      role="img"
      viewBox="0 0 100 100">
      <line
        v-for="angle in marks"
        :key="angle"
        :class="{ quarter: angle % 90 === 0 }"
        :transform="`rotate(${angle} 50 50)`"
        class="mark"
        x1="50"
        x2="50"
        y1="4.5"
        :y2="angle % 90 === 0 ? 10 : 8" />
      <text v-if="size === 'small'" class="city" font-size="9" x="50" y="73" text-anchor="middle">
        {{ label.slice(0, 3).toUpperCase() }}
      </text>
      <g :transform="`rotate(${angles.hour} 50 50)`">
        <line class="hand hour" x1="50" x2="50" y1="50" y2="27" />
      </g>
      <g :transform="`rotate(${angles.minute} 50 50)`">
        <line class="hand minute" x1="50" x2="50" y1="50" y2="14" />
      </g>
      <g v-if="settings.seconds" :transform="`rotate(${angles.second} 50 50)`">
        <line class="hand second" x1="50" x2="50" y1="58" y2="9" />
      </g>
      <circle class="pin" cx="50" cy="50" r="3.6" />
    </svg>
    <div v-if="settings.style === 'digital' || size !== 'small'" class="details">
      <span class="label">{{ label }}</span>
      <span class="time">{{ time }}</span>
      <span class="date">{{ date }}</span>
      <span v-if="offset" class="offset">{{ offset }}</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.clock {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  width: 100%;
  height: 100%;
  padding: 0.875rem 1.375rem 0.875rem 0.875rem;
  container-type: size;

  &.analog.small {
    justify-content: center;
    padding: 0.875rem;
  }

  &.digital {
    padding: 1.25rem 1.375rem;
  }
}

.face {
  flex: none;
  height: 100%;
  aspect-ratio: 1;

  .mark,
  .hand {
    stroke: currentcolor;
    stroke-linecap: round;
  }

  .mark {
    stroke-width: 1.4;

    &.quarter {
      stroke-width: 2.4;
    }
  }

  .city {
    fill: currentcolor;
    font-weight: 700;
  }

  .hand {
    &.hour {
      stroke-width: 4.4;
    }

    &.minute {
      stroke-width: 3;
    }

    &.second {
      stroke: v-bind("themeVars.primaryColor");
      stroke-width: 1.2;
    }
  }

  .pin {
    fill: v-bind("themeVars.brandAccentColor");
  }
}

.details {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;

  .label {
    font-size: clamp(0.9375rem, 8.5cqh, 1.125rem);
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .time {
    margin: 0.12em 0;
    font-size: clamp(1.75rem, 24cqh, 3.25rem);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.04em;
    line-height: 1;
  }

  .date,
  .offset {
    font-size: clamp(0.8125rem, 7.4cqh, 1rem);
    color: v-bind("themeVars.textColor3");
  }

  .date::first-letter {
    text-transform: uppercase;
  }
}

.digital.small .details .time {
  font-size: clamp(1.4rem, 20cqh, 2.5rem);
}
</style>
