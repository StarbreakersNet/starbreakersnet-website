<script setup lang="ts">
import type { NDescriptionsItem } from "naive-ui";

// n-descriptions lit les props et le contenu de ses lignes sans les afficher, et ne les reconnaît
// qu'à cette option
defineOptions({ DESCRIPTION_ITEM_FLAG: true });

defineProps</* @vue-ignore */ InstanceType<typeof NDescriptionsItem>["$props"]>();

defineSlots<{ default(): unknown; label?(): unknown }>();
</script>

<template>
  <slot />
</template>
