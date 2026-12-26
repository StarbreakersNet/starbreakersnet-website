<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { useTemplateRef, watch } from "vue";
import { EditorContent, useEditor } from "@tiptap/vue-3";
import { markdownExtensions } from "@/utils/markdown";
import { type FitState, useFitContent } from "@/composables/useFitContent";
import type { MarkdownSettings } from "@/types/Widget";

const { settings } = defineProps<{
  settings: MarkdownSettings;
}>();

const emit = defineEmits<{
  fit: [state: FitState];
}>();

const themeVars = useThemeVars();

// Note affichée par TipTap en lecture seule, avec les mêmes extensions que son éditeur
// (utils/markdown.ts) : même rendu, et pas d'injection de HTML possible.
const editor = useEditor({
  content: settings.content,
  contentType: "markdown",
  editable: false,
  extensions: markdownExtensions(),
  // Texte en place dans la page : on peut vérifier qu'il tient
  onCreate: () => fit(),
});

// Pas d'ascenseur : texte réduit pour tenir (voir useFitContent)
const rootRef = useTemplateRef<HTMLElement>("rootRef");

const { overflowing, fit } = useFitContent(rootRef, [() => settings.content], {
  onFit: state => emit("fit", state),
});

function showContent(content: string) {
  editor.value?.commands.setContent(content, { contentType: "markdown", emitUpdate: false });
}

watch(() => settings.content, showContent);
</script>

<template>
  <div ref="rootRef" :class="{ clipped: overflowing }" class="markdown">
    <editor-content :editor="editor" />
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/markdown";

.markdown {
  width: 100%;
  height: 100%;
  padding: 1.5rem 1.625rem;
  overflow: hidden;
  line-height: 1.45;
  font-size: calc(var(--fit, 1) * 1.05rem);
  color: v-bind("themeVars.textColor1");
  overflow-wrap: anywhere;

  // Trop long même réduit : la fin s'estompe au lieu d'afficher un ascenseur
  &.clipped {
    mask-image: linear-gradient(to bottom, #000 80%, transparent);
  }

  @include markdown.content(
    v-bind("themeVars.buttonColor2"),
    v-bind("themeVars.dividerColor"),
    v-bind("themeVars.textColor3")
  );

  :deep(.ProseMirror > :last-child) {
    margin-bottom: 0;
  }
}
</style>
