<script lang="ts" setup>
import {
  type Icon,
  IconBold,
  IconCode,
  IconHeading,
  IconItalic,
  IconLink,
  IconList,
  IconListNumbers,
  IconQuote,
  IconStrikethrough,
  IconUnlink,
} from "@tabler/icons-vue";
import { useThemeVars, type CardProps } from "naive-ui";
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef } from "vue";
import { EditorContent, useEditor, type Editor } from "@tiptap/vue-3";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SInput from "@/components/c/sInput.vue";
import SCard from "@/components/c/sCard.vue";
import SScrollbar from "@/components/c/sScrollbar.vue";
import SText from "@/components/c/sText.vue";
import { markdownExtensions } from "@/utils/markdown";
import { normalizeUrl } from "@/utils/url";

const markdown = defineModel<string>({ required: true });

// Éditeur du widget Note, sans Markdown à écrire (TipTap). Le texte reste enregistré en Markdown,
// comme avant : les notes existantes s'ouvrent telles quelles. Mêmes extensions que l'affichage
// du widget (utils/markdown.ts), pour que la note s'affiche comme on l'a écrite.

const { maxLength } = defineProps<{
  maxLength: number;
}>();

const length = ref(markdown.value.length);

const tooLong = computed(() => length.value > maxLength);

const themeVars = useThemeVars();

// Le cadre suit l'éditeur comme celui d'un champ : bordure principale au focus, rouge en erreur
const frame = computed((): CardProps["themeOverrides"] => {
  const { borderColor, borderRadius, errorColor, inputColor, primaryColor } = themeVars.value;
  const activeColor = editor.value?.isFocused ? primaryColor : borderColor;

  return {
    borderRadius,
    borderColor: tooLong.value ? errorColor : activeColor,
    color: inputColor,
    colorModal: inputColor,
    paddingSmall: "0.375rem 0.875rem 0.625rem",
  };
});

const editor = useEditor({
  content: markdown.value,
  contentType: "markdown",
  extensions: markdownExtensions(),
  editorProps: {
    attributes: {
      "aria-label": "Texte de la note",
      "aria-multiline": "true",
      "role": "textbox",
    },
  },
  onUpdate: ({ editor }) => {
    const next = editor.getMarkdown();

    length.value = next.length;

    // Au-delà de la limite, le texte n'est plus enregistré tant qu'il n'est pas raccourci
    if (next.length <= maxLength) {
      markdown.value = next;
    }
  },
});

interface Action {
  label: string;
  icon: Icon;
  active: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
}

const ACTIONS: Action[] = [
  {
    label: "Titre",
    icon: IconHeading,
    active: editor => editor.isActive("heading"),
    run: editor => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: "Gras",
    icon: IconBold,
    active: editor => editor.isActive("bold"),
    run: editor => editor.chain().focus().toggleBold().run(),
  },
  {
    label: "Italique",
    icon: IconItalic,
    active: editor => editor.isActive("italic"),
    run: editor => editor.chain().focus().toggleItalic().run(),
  },
  {
    label: "Barré",
    icon: IconStrikethrough,
    active: editor => editor.isActive("strike"),
    run: editor => editor.chain().focus().toggleStrike().run(),
  },
  {
    label: "Liste à puces",
    icon: IconList,
    active: editor => editor.isActive("bulletList"),
    run: editor => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Liste numérotée",
    icon: IconListNumbers,
    active: editor => editor.isActive("orderedList"),
    run: editor => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    label: "Citation",
    icon: IconQuote,
    active: editor => editor.isActive("blockquote"),
    run: editor => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    label: "Code",
    icon: IconCode,
    active: editor => editor.isActive("code"),
    run: editor => editor.chain().focus().toggleCode().run(),
  },
];

// --- Lien : adresse saisie sous la barre d'outils

const linkOpen = ref(false);
const linkUrl = ref("");
const linkInputRef = useTemplateRef<InstanceType<typeof SInput>>("linkInputRef");

const linkHref = computed(() => normalizeUrl(linkUrl.value));

const linkInvalid = computed(() => linkUrl.value.trim() !== "" && !linkHref.value);

const onLink = computed(() => editor.value?.isActive("link") ?? false);

const linkLabel = computed(() => (onLink.value ? "Retirer le lien" : "Lien"));

async function toggleLink() {
  if (onLink.value) {
    editor.value?.chain().focus().extendMarkRange("link").unsetLink().run();
  } else {
    linkUrl.value = "";
    linkOpen.value = true;

    await nextTick();
    linkInputRef.value?.focus();
  }
}

function applyLink() {
  const href = linkHref.value;
  const current = editor.value;

  if (href && current) {
    const chain = current.chain().focus();

    if (current.state.selection.empty) {
      // Sans texte sélectionné, l'adresse devient le texte du lien
      const mark = { type: "link", attrs: { href } };

      chain.insertContent({ type: "text", text: href, marks: [mark] });
    } else {
      chain.extendMarkRange("link").setLink({ href });
    }

    chain.run();
    linkOpen.value = false;
  }
}

function cancelLink() {
  linkOpen.value = false;
  editor.value?.commands.focus();
}

function handleLinkKeydown(event: KeyboardEvent) {
  if (event.key === "Enter") {
    event.preventDefault();
    applyLink();
  }

  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    cancelLink();
  }
}

onBeforeUnmount(() => editor.value?.destroy());
</script>

<template>
  <s-card
    :segmented="{ content: true }"
    :theme-overrides="frame"
    class="note-editor"
    header-style="padding: 0.375rem"
    size="small">
    <template #header>
      <s-flex v-if="editor" :size="2" aria-label="Mise en forme" role="toolbar" wrap>
        <s-button
          v-for="action in ACTIONS"
          :key="action.label"
          :aria-label="action.label"
          :aria-pressed="action.active(editor)"
          :tooltip="action.label"
          :type="action.active(editor) ? 'primary' : 'default'"
          quaternary
          size="small"
          @click="action.run(editor)">
          <component :is="action.icon" />
        </s-button>
        <s-button
          :aria-label="linkLabel"
          :aria-pressed="onLink"
          :tooltip="linkLabel"
          :type="onLink || linkOpen ? 'primary' : 'default'"
          quaternary
          size="small"
          @click="toggleLink()">
          <component :is="onLink ? IconUnlink : IconLink" />
        </s-button>
      </s-flex>
      <s-flex v-if="linkOpen" :size="6" class="link-row">
        <s-input
          ref="linkInputRef"
          v-model:value="linkUrl"
          :status="linkInvalid ? 'error' : undefined"
          placeholder="https://exemple.fr"
          size="small"
          @keydown="handleLinkKeydown($event)" />
        <s-button :disabled="!linkHref" size="small" type="primary" @click="applyLink()">
          Ajouter
        </s-button>
        <s-button quaternary size="small" @click="cancelLink()">Annuler</s-button>
      </s-flex>
    </template>
    <s-scrollbar style="max-height: 22rem">
      <editor-content :editor="editor" class="content" />
    </s-scrollbar>
    <template #footer>
      <s-text
        :depth="tooLong ? undefined : 3"
        :type="tooLong ? 'error' : undefined"
        class="count"
        tag="p">
        <template v-if="tooLong">Texte trop long : il n'est plus enregistré.</template>
        {{ length }} / {{ maxLength }}
      </s-text>
    </template>
  </s-card>
</template>

<style lang="scss" scoped>
@use "@/assets/markdown";

.note-editor {
  .link-row {
    margin-top: 0.375rem;
  }

  .content {
    padding-top: 0.75rem;
    font-weight: 400;
    line-height: 1.45;
    overflow-wrap: anywhere;
    cursor: text;

    :deep(.ProseMirror) {
      min-height: 9rem;
      outline: none;
    }

    @include markdown.content(
      v-bind("themeVars.buttonColor2"),
      v-bind("themeVars.dividerColor"),
      v-bind("themeVars.textColor3")
    );
  }

  .count {
    font-size: 0.75rem;
    text-align: right;
  }
}
</style>
