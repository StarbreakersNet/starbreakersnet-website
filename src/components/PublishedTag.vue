<script lang="ts" setup>
import STag from "@/components/c/sTag.vue";

const { published } = defineProps<{
  published: boolean;
}>();
</script>

<template>
  <s-tag :bordered="false" :type="published ? 'success' : 'default'" size="small">
    {{ published ? "En ligne" : "Masqué" }}
  </s-tag>
</template>
