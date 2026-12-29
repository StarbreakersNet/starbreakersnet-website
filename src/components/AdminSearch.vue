<script lang="ts" setup>
import { IconPlus, IconSearch, IconUser, type Icon } from "@tabler/icons-vue";
import _ from "lodash";
import { useThemeVars } from "naive-ui";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { type RouteLocationRaw, useRouter } from "vue-router";
import SInput from "@/components/c/sInput.vue";
import SModal from "@/components/c/sModal.vue";
import SText from "@/components/c/sText.vue";
import { useAdminAppsStore } from "@/stores/adminApps";
import { useAdminSlidesStore } from "@/stores/adminSlides";
import { useMembersStore } from "@/stores/members";
import { useUserStore } from "@/stores/user";
import type { Member } from "@/types/Member";
import { findAdminModule, getAllowedGroups } from "@/utils/adminModules";
import { matchesSearch } from "@/utils/search";
import { formatUserTag } from "@/utils/userTag";

interface Result {
  key: string;
  label: string;
  /** Module ou nature du résultat */
  detail: string;
  icon: Icon;
  to: RouteLocationRaw;
}

const show = defineModel<boolean>("show", { required: true });

const SEARCH_DELAY = 200;
const MEMBERS_MAX = 5;

const router = useRouter();
const user = useUserStore();
const adminSlides = useAdminSlidesStore();
const adminApps = useAdminAppsStore();
const members = useMembersStore();
const themeVars = useThemeVars();

const search = ref("");
const activeIndex = ref(0);
const foundMembers = ref<Member[]>([]);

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

const contents = computed<Result[]>(() => [
  ...adminSlides.slides.map(({ id, title }) => ({
    key: id,
    label: title,
    detail: "Diapo",
    icon: findAdminModule("admin-slides")!.module.icon,
    to: { name: "admin-slide", params: { slideId: id } },
  })),
  ...adminApps.apps.map(({ id, name }) => ({
    key: id,
    label: name,
    detail: "App",
    icon: findAdminModule("admin-apps")!.module.icon,
    to: { name: "admin-app", params: { appId: id } },
  })),
]);

const memberResults = computed<Result[]>(() =>
  foundMembers.value.map(({ id, username, tag, email }) => ({
    key: id,
    label: `${username} ${formatUserTag(tag)}`,
    detail: email,
    icon: IconUser,
    to: { name: "admin-member", params: { memberId: id } },
  }))
);

const results = computed(() =>
  search.value.trim()
    ? [
        ...[...pages.value, ...contents.value].filter(({ label }) =>
          matchesSearch(label, search.value)
        ),
        ...memberResults.value,
      ]
    : pages.value
);

async function searchMembers() {
  const found =
    search.value.trim() && user.can("members.read")
      ? await members.search({ search: search.value })
      : [];

  foundMembers.value = found.slice(0, MEMBERS_MAX);
}

const searchMembersLater = _.debounce(searchMembers, SEARCH_DELAY);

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

watch(search, () => {
  activeIndex.value = 0;
  searchMembersLater();
});

watch(show, async isShown => {
  search.value = "";
  if (isShown) {
    await Promise.all([
      user.can("slides") && !adminSlides.slides.length && adminSlides.load(),
      user.can("apps") && !adminApps.apps.length && adminApps.load(),
    ]);
  }
});

onMounted(() => window.addEventListener("keydown", handleShortcut));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleShortcut);
  searchMembersLater.cancel();
});
</script>

<template>
  <s-modal v-model:show="show" transform-origin="center">
    <div class="admin-search">
      <s-input
        v-model:value="search"
        autofocus
        class="field"
        placeholder="Une page, une diapo, une app, un membre…"
        size="large"
        @keydown="handleKeydown($event)">
        <template #prefix>
          <icon-search />
        </template>
      </s-input>
      <ul v-if="results.length" class="results">
        <li v-for="(result, index) in results" :key="result.key">
          <button
            :class="{ active: index === activeIndex }"
            class="result"
            type="button"
            @click="open(result)"
            @mousemove="activeIndex = index">
            <component :is="result.icon" />
            <span class="label">{{ result.label }}</span>
            <s-text class="detail" depth="3">{{ result.detail }}</s-text>
          </button>
        </li>
      </ul>
      <s-text v-else class="empty" depth="3" tag="p">Aucun résultat.</s-text>
    </div>
  </s-modal>
</template>

<style lang="scss" scoped>
.admin-search {
  align-self: flex-start;
  width: min(38rem, calc(100vw - 2rem));
  margin-top: 12svh;
  padding: 0.5rem;
  border-radius: 0.875rem;
  background: v-bind("themeVars.modalColor");
  box-shadow: v-bind("themeVars.boxShadow3");

  .field {
    scale: none;
  }

  .results {
    max-height: 50svh;
    margin-top: 0.5rem;
    padding: 0;
    overflow-y: auto;
    list-style: none;
  }

  .result {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    width: 100%;
    padding: 0.5rem 0.75rem;
    border: 0;
    border-radius: v-bind("themeVars.borderRadius");
    background: none;
    color: v-bind("themeVars.textColor2");
    font: inherit;
    font-size: 0.875rem;
    text-align: left;
    cursor: pointer;

    &.active {
      background: v-bind("themeVars.buttonColor2");
    }
  }

  .label {
    flex: none;
    max-width: 60%;
    overflow: hidden;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .detail {
    flex: 1;
    overflow: hidden;
    text-align: right;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .empty {
    padding: 1.5rem;
    text-align: center;
  }
}
</style>
