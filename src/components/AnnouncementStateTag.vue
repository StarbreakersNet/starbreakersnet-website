<script lang="ts" setup>
import { computed } from "vue";
import STag from "@/components/c/sTag.vue";
import { ANNOUNCEMENT_STATE_LABELS } from "@/models/AnnouncementStateLabel";
import type { AnnouncementState } from "@/types/Announcement";

const { state } = defineProps<{
  state: AnnouncementState;
}>();

const content = computed(() => ANNOUNCEMENT_STATE_LABELS[state]);
</script>

<template>
  <s-tag :bordered="false" :type="content.type" size="small">{{ content.label }}</s-tag>
</template>
