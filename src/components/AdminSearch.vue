<script lang="ts" setup>
import { IconPlus, IconSearch, IconUser, type Icon } from "@tabler/icons-vue";
import _ from "lodash";
import type { MenuOption } from "naive-ui";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { type RouteLocationRaw, useRouter } from "vue-router";
import RecordSkeleton from "@/components/RecordSkeleton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SInput from "@/components/c/sInput.vue";
import SMenu from "@/components/c/sMenu.vue";
import SModal from "@/components/c/sModal.vue";
import SScrollbar from "@/components/c/sScrollbar.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useAdminAnnouncementsStore } from "@/stores/adminAnnouncements";
import { useAdminAppsStore } from "@/stores/adminApps";
import { useAdminEventsStore } from "@/stores/adminEvents";
import { useAdminSlidesStore } from "@/stores/adminSlides";
import { useMembersStore } from "@/stores/members";
import { useUserStore } from "@/stores/user";
import type { Member } from "@/types/Member";
import { findAdminModule, getAllowedGroups } from "@/utils/adminModules";
import { renderIcon } from "@/utils/icons";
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
const adminAnnouncements = useAdminAnnouncementsStore();
const adminEvents = useAdminEventsStore();
const members = useMembersStore();

const search = ref("");
const activeIndex = ref(0);
const foundMembers = ref<Member[]>([]);
/** Dernière recherche dont les membres sont arrivés */
const searchedText = ref("");
const loadingContents = useLoader();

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
  ...adminAnnouncements.announcements.map(({ id, text }) => ({
    key: id,
    label: text,
    detail: "Annonce",
    icon: findAdminModule("admin-announcements")!.module.icon,
    to: { name: "admin-announcement", params: { announcementId: id } },
  })),
  ...adminEvents.events.map(({ id, title }) => ({
    key: id,
    label: title,
    detail: "Événement",
    icon: findAdminModule("admin-events")!.module.icon,
    to: { name: "admin-event", params: { eventId: id } },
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

const options = computed<MenuOption[]>(() =>
  results.value.map(({ key, label, detail, icon }) => ({
    key,
    label,
    extra: detail,
    icon: () => renderIcon(icon),
  }))
);

const isSearching = computed(
  () =>
    !!search.value.trim() &&
    (loadingContents.loading || (user.can("members.read") && searchedText.value !== search.value))
);

async function searchMembers() {
  const text = search.value;
  const found =
    text.trim() && user.can("members.read") ? await members.search({ search: text }) : [];

  // Une réponse en retard sur ce qui est écrit maintenant est ignorée
  if (text === search.value) {
    foundMembers.value = found.slice(0, MEMBERS_MAX);
    searchedText.value = text;
  }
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

async function loadContents() {
  await Promise.all([
    user.can("slides") && !adminSlides.slides.length && adminSlides.load(),
    user.can("apps") && !adminApps.apps.length && adminApps.load(),
    user.can("announcements") &&
      !adminAnnouncements.announcements.length &&
      adminAnnouncements.load(),
    user.can("events") && !adminEvents.events.length && adminEvents.load(),
  ]);
}

watch(activeIndex, async () => {
  await nextTick();
  document
    .querySelector(".admin-search .n-menu-item-content--selected")
    ?.scrollIntoView({ block: "nearest" });
});

watch(search, () => {
  activeIndex.value = 0;
  searchMembersLater();
});

watch(show, async isShown => {
  search.value = "";
  if (isShown) {
    await loadingContents.run(loadContents);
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
    <s-card :bordered="false" class="admin-search" content-style="padding: 0.5rem">
      <s-input
        v-model:value="search"
        autofocus
        class="field"
        placeholder="Une page, une diapo, un événement, un membre…"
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
      <s-flex v-if="isSearching" :size="16" class="searching" vertical>
        <record-skeleton
          v-for="index in 2"
          :key="index"
          :index="index"
          :media="{ width: '1.125rem', height: '1.125rem', round: true }" />
      </s-flex>
      <s-text v-else-if="!results.length" class="empty" depth="3" tag="p">Aucun résultat.</s-text>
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

  .searching {
    padding: 0.75rem;
  }

  .empty {
    padding: 1.5rem;
    text-align: center;
  }
}
</style>
