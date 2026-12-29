<script lang="ts" setup>
const emit = defineEmits<{
  /** La page précédente a disparu, la suivante arrive */
  changed: [];
}>();

// La page grossit et rétrécit autour du milieu de l'écran, et pas du sien : elle est souvent plus haute
function centerScale(page: Element) {
  const middle = window.scrollY + window.innerHeight / 2;

  (page as HTMLElement).style.transformOrigin = `50% ${middle}px`;
}

// L'ancienne page a disparu : remonter plus tôt la ferait sauter pendant qu'elle part
function handleEnter(page: Element) {
  window.scrollTo(0, 0);
  centerScale(page);
  emit("changed");
}
</script>

<template>
  <transition
    mode="out-in"
    name="scale"
    @before-enter="handleEnter($event)"
    @before-leave="centerScale($event)">
    <slot />
  </transition>
</template>
