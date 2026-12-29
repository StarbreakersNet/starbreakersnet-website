<script setup lang="ts" generic="T extends { id: string }">
import { IconColumns3, IconDots, IconGripVertical, IconSearch, IconX } from "@tabler/icons-vue";
import _ from "lodash";
import {
  type DataTableColumns,
  type DataTableSortState,
  type DropdownOption,
  useThemeVars,
} from "naive-ui";
import { computed, h, onBeforeUnmount, ref } from "vue";
import { type RouteLocationRaw, useRouter } from "vue-router";
import RecordSkeleton from "@/components/RecordSkeleton.vue";
import SAlert from "@/components/c/sAlert.vue";
import SButton from "@/components/c/sButton.vue";
import SCheckbox from "@/components/c/sCheckbox.vue";
import SDataTable from "@/components/c/sDataTable.vue";
import SDropdown from "@/components/c/sDropdown.vue";
import SEmpty from "@/components/c/sEmpty.vue";
import SFlex from "@/components/c/sFlex.vue";
import SInput from "@/components/c/sInput.vue";
import SPagination from "@/components/c/sPagination.vue";
import SPopover from "@/components/c/sPopover.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import STabPane from "@/components/c/sTabPane.vue";
import STabs from "@/components/c/sTabs.vue";
import SText from "@/components/c/sText.vue";
import { useMediaQuery } from "@/composables/useMediaQuery";
import { PHONE_QUERY } from "@/models/ScreenQuery";
import type { AdminColumn } from "@/types/AdminColumn";
import type { AdminListView } from "@/types/AdminListView";
import type { AdminRowAction } from "@/types/AdminRowAction";

const search = defineModel<string>("search", { default: "" });
const view = defineModel<string>("view", { default: "" });
/** Colonne triée, précédée d'un tiret pour l'ordre décroissant */
const sort = defineModel<string>("sort", { default: "" });
const page = defineModel<number>("page", { default: 1 });
const selection = defineModel<string[]>("selection", { default: () => [] });

// La liste de tous les modules du back office : vues, recherche, filtres, tri, choix des colonnes, sélection,
// actions et pagination. Elle ne charge rien : la page lui donne les lignes à afficher
const {
  columns,
  rows,
  loading = false,
  busy = false,
  failed = false,
  views = [],
  total = 0,
  pageSize = 20,
  selectable = false,
  reorderable = false,
  rowLink,
  rowActions,
  searchPlaceholder = "Rechercher",
  emptyText = "Aucun résultat.",
} = defineProps<{
  columns: AdminColumn[];
  rows: T[];
  /** Les lignes ne sont pas encore connues */
  loading?: boolean;
  /** Une action est en cours sur les lignes affichées */
  busy?: boolean;
  failed?: boolean;
  views?: AdminListView[];
  /** Nombre de lignes de toutes les pages, sans pagination si absent */
  total?: number;
  pageSize?: number;
  selectable?: boolean;
  /** Lignes à déplacer avec la poignée */
  reorderable?: boolean;
  /** Fiche ouverte par un clic sur la ligne */
  rowLink?: (row: T) => RouteLocationRaw;
  /** Menu au bout de la ligne */
  rowActions?: (row: T) => DropdownOption[];
  searchPlaceholder?: string;
  emptyText?: string;
}>();

const emit = defineEmits<{
  action: [action: AdminRowAction<T>];
  moved: [move: { from: number; to: number }];
  retried: [];
}>();

const slots = defineSlots<{
  filters?(): unknown;
  /** Actions sur les lignes sélectionnées */
  bulk?(): unknown;
  [cell: `cell-${string}`]: (props: { row: T; index: number }) => unknown;
}>();

const SKELETON_ROWS = 8;
const SEARCH_DELAY = 250;
const HANDLE_WIDTH = 36;
const SELECTION_WIDTH = 40;
const ACTIONS_WIDTH = 52;
const INTERACTIVE = "a, button, label, input, .n-checkbox, .n-base-selection";

const router = useRouter();
const themeVars = useThemeVars();
const isPhone = useMediaQuery(PHONE_QUERY);

const hiddenKeys = ref(columns.filter(({ hidden }) => hidden).map(({ key }) => key));
const draggedIndex = ref<number | null>(null);
const targetIndex = ref<number | null>(null);

const optionalColumns = computed(() => columns.filter(({ main }) => !main));

const shownColumns = computed(() =>
  columns.filter(({ key, main }) => main || (!isPhone.value && !hiddenKeys.value.includes(key)))
);

const tableColumns = computed<DataTableColumns<T>>(
  () =>
    [
      ...(reorderable && !isPhone.value
        ? [{ key: "handle", width: HANDLE_WIDTH, className: "handle", render: renderHandle }]
        : []),
      ...(selectable && !isPhone.value
        ? [{ type: "selection" as const, width: SELECTION_WIDTH, disabled: () => loading }]
        : []),
      ...shownColumns.value.map(({ key, title, width, minWidth, sortable, media }) => ({
        key,
        title,
        width,
        minWidth: isPhone.value ? undefined : minWidth,
        ellipsis: isPhone.value || loading ? false : { tooltip: false },
        sorter: sortable,
        sortOrder: getSortOrder(key),
        render: (row: T, index: number) =>
          loading
            ? h(RecordSkeleton, { index, media })
            : (slots[`cell-${key}`]?.({ row, index }) ?? String(row[key as keyof T] ?? "")),
      })),
      ...(rowActions
        ? [
            {
              key: "actions",
              width: ACTIONS_WIDTH,
              fixed: isPhone.value ? undefined : "right",
              render: renderActions,
            },
          ]
        : []),
    ] as DataTableColumns<T>
);

// Autant de lignes que dans la page qui part, pour que la liste garde sa hauteur
const skeletonRows = computed(() =>
  Array.from({ length: rows.length || SKELETON_ROWS }, (_row, index) => ({
    id: `loading-${index}`,
  }))
);

const scrollWidth = computed(() =>
  isPhone.value
    ? undefined
    : shownColumns.value.reduce(
        (sum, { width, minWidth }) => sum + (width ?? minWidth ?? 0),
        (reorderable ? HANDLE_WIDTH : 0) +
          (selectable ? SELECTION_WIDTH : 0) +
          (rowActions ? ACTIONS_WIDTH : 0)
      )
);

const range = computed(() => {
  const first = (page.value - 1) * pageSize + 1;

  return `${first} à ${Math.min(first + pageSize - 1, total)} sur ${total}`;
});

function getSortOrder(key: string) {
  if (sort.value === key) {
    return "ascend";
  }
  return sort.value === `-${key}` ? "descend" : false;
}

function handleSort(state: DataTableSortState | DataTableSortState[] | null) {
  const sorted = Array.isArray(state) ? state[0] : state;

  sort.value = sorted?.order
    ? `${sorted.order === "descend" ? "-" : ""}${String(sorted.columnKey)}`
    : "";
}

const searchLater = _.debounce((value: string) => {
  search.value = value;
}, SEARCH_DELAY);

function toggleColumn(key: string) {
  hiddenKeys.value = hiddenKeys.value.includes(key)
    ? hiddenKeys.value.filter(hiddenKey => hiddenKey !== key)
    : [...hiddenKeys.value, key];
}

function renderHandle() {
  return h(IconGripVertical);
}

function renderActions(row: T) {
  const options = loading ? [] : (rowActions?.(row) ?? []);

  return options.length
    ? h(
        SDropdown,
        {
          options,
          placement: "bottom-end",
          trigger: "click",
          onSelect: (key: string) => emit("action", { key, row }),
        },
        () => h(SButton, { quaternary: true, size: "small" }, { icon: () => h(IconDots) })
      )
    : null;
}

function handleRowClick(event: MouseEvent, row: T) {
  const isInteractive = (event.target as Element).closest(INTERACTIVE);

  if (rowLink && !isInteractive && !window.getSelection()?.toString()) {
    router.push(rowLink(row));
  }
}

function endDrag() {
  draggedIndex.value = null;
  targetIndex.value = null;
}

function handleDrop() {
  const [from, to] = [draggedIndex.value, targetIndex.value];

  endDrag();
  if (from !== null && to !== null && from !== to) {
    emit("moved", { from, to });
  }
}

function getDropClass(index: number) {
  if (targetIndex.value !== index || draggedIndex.value === null) {
    return "";
  }
  return index > draggedIndex.value ? "drop-after" : "drop-before";
}

function getDragProps(index: number) {
  return {
    draggable: true,
    onDragstart: () => (draggedIndex.value = index),
    onDragover: (event: DragEvent) => {
      event.preventDefault();
      targetIndex.value = index;
    },
    onDrop: handleDrop,
    onDragend: endDrag,
  };
}

function getRowProps(row: T, index: number) {
  if (loading) {
    return {};
  }
  return {
    class: { linked: !!rowLink, dragged: draggedIndex.value === index },
    onClick: (event: MouseEvent) => handleRowClick(event, row),
    ...(reorderable && !isPhone.value ? getDragProps(index) : {}),
  };
}

onBeforeUnmount(() => searchLater.cancel());
</script>

<template>
  <div class="admin-table">
    <s-tabs v-if="views.length" v-model:value="view" class="views" type="line">
      <s-tab-pane v-for="item in views" :key="item.value" :name="item.value">
        <template #tab>
          {{ item.label }}
          <span class="count">
            <s-skeleton v-if="item.count === undefined && loading" text width="1rem" />
            <template v-else>{{ item.count }}</template>
          </span>
        </template>
      </s-tab-pane>
    </s-tabs>
    <s-flex v-if="selection.length" :size="8" class="toolbar selected" wrap>
      <s-text strong>
        {{ selection.length }} {{ selection.length > 1 ? "sélectionnés" : "sélectionné" }}
      </s-text>
      <slot name="bulk" />
      <s-button quaternary size="small" @click="selection = []">
        <template #icon>
          <icon-x />
        </template>
        Annuler la sélection
      </s-button>
    </s-flex>
    <s-flex v-else :size="8" class="toolbar" wrap>
      <s-input
        :default-value="search"
        :placeholder="searchPlaceholder"
        class="search"
        clearable
        @update:value="searchLater($event)">
        <template #prefix>
          <icon-search />
        </template>
      </s-input>
      <slot name="filters" />
      <s-popover
        v-if="optionalColumns.length && !isPhone"
        :show-arrow="false"
        placement="bottom-end"
        trigger="click">
        <template #trigger>
          <s-button class="columns" secondary>
            <template #icon>
              <icon-columns-3 />
            </template>
            Colonnes
          </s-button>
        </template>
        <s-flex :size="8" vertical>
          <s-checkbox
            v-for="{ key, title } in optionalColumns"
            :key="key"
            :checked="!hiddenKeys.includes(key)"
            @update:checked="toggleColumn(key)">
            {{ title }}
          </s-checkbox>
        </s-flex>
      </s-popover>
    </s-flex>
    <s-alert v-if="failed" type="error">
      <template #default>
        Impossible de charger la liste.
        <s-button link @click="emit('retried')">Réessayer</s-button>
      </template>
    </s-alert>
    <s-data-table
      v-else
      v-model:checked-row-keys="selection"
      :columns="tableColumns"
      :data="loading ? skeletonRows : rows"
      :loading="busy"
      :row-class-name="(_row: T, index: number) => getDropClass(index)"
      :row-key="(row: T) => row.id"
      :row-props="getRowProps"
      :scroll-x="scrollWidth"
      remote
      table-layout="fixed"
      @update:sorter="handleSort($event)">
      <template #empty>
        <s-empty :description="emptyText" :show-icon="false" />
      </template>
    </s-data-table>
    <s-flex v-if="total > pageSize" :size="12" class="pages" justify="space-between" wrap>
      <s-text depth="3">{{ range }}</s-text>
      <s-pagination v-model:page="page" :item-count="total" :page-size="pageSize" />
    </s-flex>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.admin-table {
  .views {
    margin-bottom: 0.75rem;

    :deep(.n-tab-pane) {
      display: none;
    }
  }

  .count {
    margin-left: 0.375rem;
    color: v-bind("themeVars.textColor3");
    font-weight: 400;
    font-variant-numeric: tabular-nums;
  }

  .toolbar {
    min-height: v-bind("themeVars.heightMedium");
    margin-bottom: 0.75rem;
  }

  .search {
    flex: 0 1 20rem;
    scale: none;
  }

  .columns {
    margin-left: auto;
  }

  .pages {
    margin-top: 0.75rem;
  }

  // Lignes créées par Naive UI
  :deep(.n-data-table) {
    .linked {
      cursor: pointer;
    }

    .handle {
      padding-right: 0;
      color: v-bind("themeVars.textColor3");
      cursor: grab;
    }

    .dragged {
      opacity: 0.4;
    }

    .drop-before .n-data-table-td {
      box-shadow: inset 0 2px v-bind("themeVars.primaryColor");
    }

    .drop-after .n-data-table-td {
      box-shadow: inset 0 -2px v-bind("themeVars.primaryColor");
    }
  }

  @media (max-width: variables.$sn-phone) {
    .search {
      flex: 1 1 100%;
    }
  }
}
</style>
