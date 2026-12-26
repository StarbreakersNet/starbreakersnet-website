<script lang="ts" setup>
import { IconArrowDown, IconArrowUp, IconTrash } from "@tabler/icons-vue";
import { ref } from "vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SInputGroup from "@/components/c/sInputGroup.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import SText from "@/components/c/sText.vue";
import { createId } from "@/utils/id";
import { LINKS_MAX } from "@/models/WidgetDefinition";
import { normalizeUrl } from "@/utils/url";
import type { LinkItem, LinksSettings } from "@/types/Widget";

const settings = defineModel<LinksSettings>("settings", { required: true });

const newTitle = ref("");
const newUrl = ref("");
const urlError = ref("");

function hostname(url: string) {
  return new URL(url).hostname;
}

function setLinks(links: LinkItem[]) {
  settings.value = { ...settings.value, links };
}

function addLink() {
  const url = normalizeUrl(newUrl.value);

  if (url) {
    const link = { id: createId(), title: newTitle.value.trim(), url };

    setLinks([...settings.value.links, link]);

    newTitle.value = "";
    newUrl.value = "";
    urlError.value = "";
  } else {
    urlError.value = "Adresse invalide (http ou https uniquement)";
  }
}

function removeLink(id: string) {
  setLinks(settings.value.links.filter(link => link.id !== id));
}

function moveLink(index: number, direction: -1 | 1) {
  const links = [...settings.value.links];
  const [link] = links.splice(index, 1);

  links.splice(index + direction, 0, link!);
  setLinks(links);
}

function renameLink(id: string, title: string) {
  const links = settings.value.links.map(link => (link.id === id ? { ...link, title } : link));

  setLinks(links);
}

function updateNewTab(newTab: boolean) {
  settings.value = { ...settings.value, newTab };
}
</script>

<template>
  <s-form :model="settings" label-placement="top" @submit="addLink()">
    <s-form-item label="Liens">
      <s-text v-if="settings.links.length === 0" depth="3">Aucun lien pour l'instant.</s-text>
      <ol v-else class="list">
        <li v-for="(link, index) in settings.links" :key="link.id">
          <s-flex :size="8" :wrap="false">
            <s-input
              :maxlength="40"
              :placeholder="hostname(link.url)"
              :value="link.title"
              class="title"
              size="small"
              @update:value="renameLink(link.id, $event)" />
            <s-text class="url" depth="3">{{ link.url }}</s-text>
            <s-flex :size="2">
              <s-button
                :disabled="index === 0"
                aria-label="Monter"
                quaternary
                size="small"
                tooltip="Monter"
                @click="moveLink(index, -1)">
                <icon-arrow-up />
              </s-button>
              <s-button
                :disabled="index === settings.links.length - 1"
                aria-label="Descendre"
                quaternary
                size="small"
                tooltip="Descendre"
                @click="moveLink(index, 1)">
                <icon-arrow-down />
              </s-button>
              <s-button
                aria-label="Supprimer"
                quaternary
                size="small"
                tooltip="Supprimer"
                type="error"
                @click="removeLink(link.id)">
                <icon-trash />
              </s-button>
            </s-flex>
          </s-flex>
        </li>
      </ol>
    </s-form-item>
    <s-form-item
      v-if="settings.links.length < LINKS_MAX"
      :feedback="urlError"
      :validation-status="urlError ? 'error' : undefined"
      label="Ajouter un lien">
      <s-input-group>
        <s-input v-model:value="newTitle" :maxlength="40" placeholder="Nom (facultatif)" />
        <s-input
          v-model:value="newUrl"
          placeholder="exemple.fr"
          @keydown.enter.prevent="addLink()"
          @update:value="urlError = ''" />
        <s-button :disabled="!newUrl.trim()" type="primary" @click="addLink()">Ajouter</s-button>
      </s-input-group>
    </s-form-item>
    <s-form-item label="Ouvrir dans un nouvel onglet">
      <s-switch :value="settings.newTab" @update:value="updateNewTab($event)" />
    </s-form-item>
  </s-form>
</template>

<style lang="scss" scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
  padding: 0;
  list-style: none;
}

.title {
  flex: 0 1 10rem;
}

.url {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.85em;
}
</style>
