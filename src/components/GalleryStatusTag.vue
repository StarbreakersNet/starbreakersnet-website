<script lang="ts" setup>
import { computed } from "vue";
import STag from "@/components/c/sTag.vue";
import { GALLERY_STATUS_LABELS } from "@/models/GalleryStatusLabel";
import type { GalleryStatus } from "@/types/GalleryItem";

const { status } = defineProps<{
  status: GalleryStatus;
}>();

const content = computed(() => GALLERY_STATUS_LABELS[status]);
</script>

<template>
  <s-tag :bordered="false" :type="content.type" size="small">{{ content.label }}</s-tag>
</template>
