<script lang="ts" setup>
import { IconArrowDown, IconArrowUp, IconPencil, IconTrash } from "@tabler/icons-vue";
import { useThemeVars } from "naive-ui";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SPopconfirm from "@/components/c/sPopconfirm.vue";
import SSwitch from "@/components/c/sSwitch.vue";
import SText from "@/components/c/sText.vue";

// Une ligne d'une liste rangée à la main dans le back office : diapo ou app
const {
  title,
  detail,
  published,
  first = false,
  last = false,
  removable = false,
  busy = false,
} = defineProps<{
  title: string;
  detail: string;
  published: boolean;
  first?: boolean;
  last?: boolean;
  removable?: boolean;
  /** Une action est en cours sur la liste */
  busy?: boolean;
}>();

const emit = defineEmits<{
  moved: [step: -1 | 1];
  publishedChanged: [published: boolean];
  edited: [];
  removed: [];
}>();

defineSlots<{
  thumbnail(): unknown;
}>();

const themeVars = useThemeVars();
</script>

<template>
  <s-card
    :class="{ hidden: !published }"
    class="admin-list-item"
    content-style="padding: 0.75rem 1rem 0.75rem 0.75rem">
    <s-flex :size="[16, 12]" justify="space-between" wrap>
      <s-flex :size="16" :wrap="false" class="summary">
        <div class="thumbnail">
          <slot name="thumbnail" />
        </div>
        <div class="texts">
          <s-text class="title" strong tag="h3">{{ title }}</s-text>
          <s-text class="detail" depth="3" tag="p">{{ detail }}</s-text>
        </div>
      </s-flex>
      <s-flex :size="[4, 8]" class="controls">
        <s-flex :size="8" class="state" tag="label">
          <s-text depth="3">{{ published ? "En ligne" : "Masqué" }}</s-text>
          <s-switch
            :disabled="busy"
            :value="published"
            @update:value="emit('publishedChanged', $event)" />
        </s-flex>
        <s-button
          :disabled="first || busy"
          circle
          quaternary
          size="small"
          tooltip="Monter"
          @click="emit('moved', -1)">
          <template #icon>
            <icon-arrow-up />
          </template>
        </s-button>
        <s-button
          :disabled="last || busy"
          circle
          quaternary
          size="small"
          tooltip="Descendre"
          @click="emit('moved', 1)">
          <template #icon>
            <icon-arrow-down />
          </template>
        </s-button>
        <s-button circle quaternary size="small" tooltip="Modifier" @click="emit('edited')">
          <template #icon>
            <icon-pencil />
          </template>
        </s-button>
        <s-popconfirm
          v-if="removable"
          :positive-button-props="{ type: 'error' }"
          negative-text="Annuler"
          positive-text="Supprimer"
          @positive-click="emit('removed')">
          <template #trigger>
            <s-button :disabled="busy" circle quaternary size="small">
              <template #icon>
                <icon-trash />
              </template>
            </s-button>
          </template>
          Supprimer "{{ title }}" définitivement ?
        </s-popconfirm>
        <span v-else class="no-removal" />
      </s-flex>
    </s-flex>
  </s-card>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.admin-list-item {
  .summary {
    flex: 1 1 18rem;
    min-width: 0;
  }

  .thumbnail {
    position: relative;
    flex: none;
    width: 8rem;
    aspect-ratio: 16 / 10;
    border-radius: v-bind("themeVars.borderRadius");
    overflow: hidden;
    transition: opacity 0.3s;
  }

  &.hidden .thumbnail {
    opacity: 0.45;
  }

  .texts {
    min-width: 0;
  }

  .title {
    display: block;
    margin: 0;
    font-size: 1.125rem;
  }

  .detail {
    margin: 0;
    font-size: 0.9375rem;
  }

  .state {
    margin-right: 0.75rem;
  }

  // Aligne les boutons des autres lignes
  .no-removal {
    width: v-bind("themeVars.heightSmall");
  }

  @media (max-width: variables.$sn-phone) {
    .thumbnail {
      width: 6rem;
    }

    .controls {
      width: 100%;
    }

    .state {
      margin-right: auto;
    }

    .no-removal {
      display: none;
    }
  }
}
</style>
