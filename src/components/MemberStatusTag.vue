<script lang="ts" setup>
import { computed } from "vue";
import STag from "@/components/c/sTag.vue";
import type { Member } from "@/types/Member";

const { member } = defineProps<{
  member: Member;
}>();

const status = computed(() => {
  if (member.disabled) {
    return { type: "error", label: "Désactivé" } as const;
  }
  return member.confirmed
    ? ({ type: "success", label: "Actif" } as const)
    : ({ type: "warning", label: "Email non confirmé" } as const);
});
</script>

<template>
  <s-tag :bordered="false" :type="status.type" size="small">{{ status.label }}</s-tag>
</template>
