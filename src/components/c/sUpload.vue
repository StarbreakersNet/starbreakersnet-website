<script setup lang="ts">
import { NUpload, type UploadProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ UploadProps>();
</script>

<template>
  <n-upload v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-upload>
</template>
