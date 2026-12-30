<script lang="ts" setup>
import { computed, onMounted } from "vue";
import AnnouncementBanner from "@/components/AnnouncementBanner.vue";
import { useCurrentTime } from "@/composables/useCurrentTime";
import { useAnnouncementsStore } from "@/stores/announcements";

const announcements = useAnnouncementsStore();
// L'annonce disparaît à sa date de fin, même sur une page restée ouverte
const now = useCurrentTime();

const current = computed(() => announcements.findCurrent(now.value));

onMounted(() => announcements.load());
</script>

<template>
  <transition mode="out-in" name="fade-y">
    <announcement-banner
      v-if="current"
      :key="current.id"
      :announcement="current"
      @closed="announcements.close(current)" />
  </transition>
</template>
