<script setup lang="ts">
import { useCurrentTime } from "@/composables/useCurrentTime";
import NumberAnimated from "@/components/NumberAnimated.vue";

const currentTime = useCurrentTime();
</script>

<template>
  <time class="time-clock">
    <number-animated :digits="2" :value="currentTime.getHours()" />
    <span>:</span>
    <number-animated :digits="2" :value="currentTime.getMinutes()" />
  </time>
</template>

<style lang="scss" scoped>
.time-clock {
  display: inline-flex;
  gap: 0.0625rem;
  font-variant-numeric: tabular-nums;
}
</style>
