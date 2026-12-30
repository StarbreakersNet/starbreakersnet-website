<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from "vue";

// Montre son contenu dans une page aux dimensions d'un vrai écran, réduite pour tenir dans la place
// disponible. Seule une iframe donne aux vw, aux svh et aux media queries la taille de cet écran
const { width, height } = defineProps<{
  /** Taille de l'écran imité, en pixels */
  width: number;
  height: number;
}>();

const themeVars = useThemeVars();

const boxRef = useTemplateRef<HTMLElement>("boxRef");

const page = shallowRef<Document | null>(null);
const boxWidth = ref(0);

const scale = computed(() => boxWidth.value / width);

// Naive UI et Vite ajoutent des styles à la page au fil de l'affichage. La police et la couleur du texte sont
// posées par Naive UI sur le body
function copyStyles() {
  if (page.value) {
    const styles = document.head.querySelectorAll("style, link[rel=stylesheet]");

    page.value.head.replaceChildren(...[...styles].map(style => style.cloneNode(true)));
    page.value.documentElement.dataset.theme = document.documentElement.dataset.theme;
    page.value.body.style.cssText = document.body.style.cssText;
  }
}

const styleObserver = new MutationObserver(copyStyles);
const resizeObserver = new ResizeObserver(([entry]) => {
  boxWidth.value = entry?.contentRect.width ?? 0;
});

function handleFrameLoad(event: Event) {
  page.value = (event.target as HTMLIFrameElement).contentDocument;
  copyStyles();
}

onMounted(() => {
  resizeObserver.observe(boxRef.value!);
  styleObserver.observe(document.head, { childList: true, subtree: true, characterData: true });
  styleObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  styleObserver.observe(document.body, { attributeFilter: ["style"] });
});

onBeforeUnmount(() => {
  resizeObserver.disconnect();
  styleObserver.disconnect();
});
</script>

<template>
  <div ref="boxRef" :style="{ aspectRatio: `${width} / ${height}` }" class="device-preview">
    <iframe
      srcdoc="<!doctype html>"
      :height="height"
      :style="{ scale }"
      :width="width"
      inert
      tabindex="-1"
      title="Aperçu"
      @load="handleFrameLoad($event)" />
    <teleport v-if="page" :to="page.body">
      <slot />
    </teleport>
  </div>
</template>

<style lang="scss" scoped>
.device-preview {
  position: relative;
  width: 100%;
  border-radius: v-bind("themeVars.borderRadius");
  overflow: hidden;
  box-shadow: v-bind("themeVars.boxShadow2");

  iframe {
    position: absolute;
    top: 0;
    left: 0;
    border: 0;
    transform-origin: 0 0;
    pointer-events: none;
  }
}
</style>
