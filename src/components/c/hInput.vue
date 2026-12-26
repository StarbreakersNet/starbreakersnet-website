<script setup lang="ts">
import { NInput, type InputProps, type InputSlots, type InputInst } from "naive-ui";
import { useTemplateRef } from "vue";

defineOptions({ inheritAttrs: false });

defineProps</* @vue-ignore */ InputProps>();

defineSlots<InputSlots>();

const inputRef = useTemplateRef<InputInst>("inputRef");

function blur() {
  inputRef.value?.blur();
}

function clear() {
  inputRef.value?.clear();
}

function focus() {
  inputRef.value?.focus();
}

function scrollTo(options: ScrollToOptions) {
  inputRef.value?.scrollTo(options);
}

function select() {
  inputRef.value?.select();
}

defineExpose({ blur, clear, focus, scrollTo, select });
</script>

<template>
  <n-input ref="inputRef" v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name as keyof InputSlots" v-bind="slotProps ?? {}" />
    </template>
  </n-input>
</template>

<style lang="scss" scoped>
// Le champ actif se soulève : l'ombre vient du thème, Naive UI n'a pas de variable pour la taille
.n-input {
  transition:
    scale 0.3s var(--n-bezier),
    background-color 0.3s var(--n-bezier);

  &.n-input--focus {
    z-index: 1;
    scale: 1.025;
  }

  @media (prefers-reduced-motion: reduce) {
    scale: none !important;
  }
}
</style>
