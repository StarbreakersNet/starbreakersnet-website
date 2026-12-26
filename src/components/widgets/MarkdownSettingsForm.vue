<script lang="ts" setup>
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import NoteEditor from "@/components/widgets/NoteEditor.vue";
import { MARKDOWN_MAX_LENGTH } from "@/models/WidgetDefinition";
import type { MarkdownSettings } from "@/types/Widget";

const settings = defineModel<MarkdownSettings>("settings", { required: true });

function updateContent(content: string) {
  settings.value = { ...settings.value, content };
}
</script>

<template>
  <s-form :model="settings" label-placement="top">
    <s-form-item label="Texte">
      <note-editor
        :max-length="MARKDOWN_MAX_LENGTH"
        :model-value="settings.content"
        class="editor"
        @update:model-value="updateContent($event)" />
    </s-form-item>
  </s-form>
</template>

<style lang="scss" scoped>
.editor {
  width: 100%;
}
</style>
