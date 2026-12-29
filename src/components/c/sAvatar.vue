<script setup lang="ts">
import { NAvatar, type AvatarProps } from "naive-ui";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ AvatarProps>();
</script>

<template>
  <n-avatar v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-avatar>
</template>
