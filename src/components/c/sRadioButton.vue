<script setup lang="ts">
import { NRadioButton, type RadioButtonProps } from "naive-ui";

// name : n-radio-group ne reconnaît ses boutons qu'à ce nom, sinon il les affiche plus petits et mal joints
defineOptions({ name: "RadioButton", inheritAttrs: false });

defineProps</* @vue-ignore */ RadioButtonProps>();
</script>

<template>
  <n-radio-button v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </n-radio-button>
</template>
