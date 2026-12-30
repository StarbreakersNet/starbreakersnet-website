<script setup lang="ts">
import { NSkeleton, type SkeletonProps } from "naive-ui";

interface Props extends /* @vue-ignore */ SkeletonProps {
  sharp?: boolean;
}

defineOptions({ inheritAttrs: false });

const { sharp = false } = defineProps<Props>();
</script>

<template>
  <n-skeleton :sharp="sharp" v-bind="$attrs" />
</template>
