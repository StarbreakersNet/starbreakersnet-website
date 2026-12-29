<script lang="ts" setup>
import { IconPlus, IconSearch, type Icon } from "@tabler/icons-vue";
import type { MenuOption } from "naive-ui";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { type RouteLocationRaw, useRouter } from "vue-router";
import SCard from "@/components/c/sCard.vue";
import SInput from "@/components/c/sInput.vue";
import SMenu from "@/components/c/sMenu.vue";
import SModal from "@/components/c/sModal.vue";
import SScrollbar from "@/components/c/sScrollbar.vue";
import SText from "@/components/c/sText.vue";
import { useUserStore } from "@/stores/user";
import { getAllowedGroups } from "@/utils/adminModules";
import { renderIcon } from "@/utils/icons";
import { matchesSearch } from "@/utils/search";

interface Result {
  key: string;
  label: string;
  /** Module ou nature du résultat */
  detail: string;
  icon: Icon;
  to: RouteLocationRaw;
}

const show = defineModel<boolean>("show", { required: true });

const router = useRouter();
const user = useUserStore();

const search = ref("");
const activeIndex = ref(0);

const pages = computed<Result[]>(() =>
  getAllowedGroups(user.can).flatMap(({ label: group, modules }) =>
    modules.flatMap(({ routeName, label, icon, creation }) => [
      { key: routeName, label, detail: group ?? "", icon, to: { name: routeName } },
      ...(creation
        ? [
            {
              key: creation.routeName,
              label: `Créer : ${creation.label.toLowerCase()}`,
              detail: label,
              icon: IconPlus,
              to: { name: creation.routeName },
            },
          ]
        : []),
    ])
  )
);

const results = computed(() =>
  search.value.trim()
    ? pages.value.filter(({ label }) => matchesSearch(label, search.value))
    : pages.value
);

const options = computed<MenuOption[]>(() =>
  results.value.map(({ key, label, detail, icon }) => ({
    key,
    label,
    extra: detail,
    icon: () => renderIcon(icon),
  }))
);

function moveActive(step: number) {
  const count = results.value.length;

  activeIndex.value = count ? (activeIndex.value + step + count) % count : 0;
}

function open(result?: Result) {
  if (result) {
    show.value = false;
    router.push(result.to);
  }
}

function openKey(key: string) {
  open(results.value.find(result => result.key === key));
}

function handleKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case "ArrowDown":
      event.preventDefault();
      moveActive(1);
      break;
    case "ArrowUp":
      event.preventDefault();
      moveActive(-1);
      break;
    case "Enter":
      event.preventDefault();
      open(results.value[activeIndex.value]);
      break;
  }
}

function handleShortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    show.value = !show.value;
  }
}

watch(activeIndex, async () => {
  await nextTick();
  document
    .querySelector(".admin-search .n-menu-item-content--selected")
    ?.scrollIntoView({ block: "nearest" });
});

watch(search, () => {
  activeIndex.value = 0;
});

watch(show, () => {
  search.value = "";
});

onMounted(() => window.addEventListener("keydown", handleShortcut));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleShortcut);
});
</script>

<template>
  <s-modal v-model:show="show" transform-origin="center">
    <s-card :bordered="false" class="admin-search" content-style="padding: 0.5rem">
      <s-input
        v-model:value="search"
        autofocus
        class="field"
        placeholder="Une page…"
        size="large"
        @keydown="handleKeydown($event)">
        <template #prefix>
          <icon-search />
        </template>
      </s-input>
      <s-scrollbar v-if="results.length" class="results">
        <s-menu
          :icon-size="18"
          :options="options"
          :root-indent="12"
          :value="results[activeIndex]?.key"
          @update:value="openKey($event)" />
      </s-scrollbar>
      <s-text v-else class="empty" depth="3" tag="p">Aucun résultat.</s-text>
    </s-card>
  </s-modal>
</template>

<style lang="scss" scoped>
.admin-search {
  align-self: flex-start;
  width: min(38rem, calc(100vw - 2rem));
  margin-top: 12svh;

  .field {
    scale: none;
  }

  .results {
    max-height: 50svh;
    margin-top: 0.5rem;
  }

  .empty {
    padding: 1.5rem;
    text-align: center;
  }
}
</style>
