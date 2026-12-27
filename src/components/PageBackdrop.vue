<template>
  <div class="page-backdrop">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
// Fond plein écran qui reste en place pendant que la suite de la page défile dessus. Il est dans la page, et
// pas à côté : un geste fait sur lui la fait défiler aussi
.page-backdrop {
  position: sticky;
  top: 0;
  flex: none;
  height: var(--full-height);
  margin-bottom: calc(var(--full-height) * -1);
}
</style>
