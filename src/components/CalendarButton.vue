<script lang="ts" setup>
import { IconCalendarPlus } from "@tabler/icons-vue";
import { useRoute } from "vue-router";
import SButton from "@/components/c/sButton.vue";
import type { AgendaEvent } from "@/types/AgendaEvent";
import { createCalendarFile } from "@/utils/calendarFile";
import { saveFile } from "@/utils/saveFile";

const { event } = defineProps<{
  event: AgendaEvent;
}>();

const route = useRoute();

function addToCalendar() {
  saveFile(createCalendarFile(event, `${window.location.origin}${route.path}`));
}
</script>

<template>
  <s-button block quaternary @click="addToCalendar()">
    <template #icon>
      <icon-calendar-plus />
    </template>
    Ajouter à mon agenda
  </s-button>
</template>
