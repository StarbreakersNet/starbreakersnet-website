<script lang="ts" setup>
import { computed } from "vue";
import STag from "@/components/c/sTag.vue";
import { EVENT_STATE_LABELS } from "@/models/EventStateLabel";
import type { EventState } from "@/types/AgendaEvent";

const { state } = defineProps<{
  state: EventState;
}>();

const content = computed(() => EVENT_STATE_LABELS[state]);
</script>

<template>
  <s-tag :bordered="false" :type="content.type" size="small">{{ content.label }}</s-tag>
</template>
