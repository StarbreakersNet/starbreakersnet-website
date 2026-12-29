<script lang="ts" setup>
import { IconSearch } from "@tabler/icons-vue";
import _ from "lodash";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AdminList from "@/components/AdminList.vue";
import AdminMemberItem from "@/components/AdminMemberItem.vue";
import SFlex from "@/components/c/sFlex.vue";
import SInput from "@/components/c/sInput.vue";
import SPagination from "@/components/c/sPagination.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useMembersStore } from "@/stores/members";
import { useRolesStore } from "@/stores/roles";
import { useUserStore } from "@/stores/user";
import type { Member } from "@/types/Member";

// Alignée avec public.list_members (supabase/migrations)
const PAGE_SIZE = 20;
const SEARCH_DELAY = 300;

const store = useMembersStore();
const roles = useRolesStore();
const user = useUserStore();

const loading = useLoader();
const saving = useLoader();
const search = ref("");
const page = ref(1);

const grantableRoles = computed(() => roles.roles.filter(({ grantable }) => grantable));

async function load() {
  await loading.run(() => store.load(search.value, page.value));
}

const searchLater = _.debounce(load, SEARCH_DELAY);

function handleSearch() {
  page.value = 1;
  searchLater();
}

async function handlePageChange(newPage: number) {
  page.value = newPage;
  await load();
  window.scrollTo(0, 0);
}

async function changeRole(member: Member, roleId: string | null) {
  const role = roles.roles.find(({ id }) => id === roleId);

  await saving.run(() => store.setRole(member, role));
}

async function removeMember(member: Member) {
  if (await saving.run(() => store.remove(member))) {
    // Le dernier de sa page : la précédente prend sa place
    if (store.members.length === 1 && page.value > 1) {
      page.value--;
    }
    await load();
  }
}

onMounted(async () => {
  await Promise.all([load(), user.can("roles") && roles.load()]);
});
onBeforeUnmount(() => searchLater.cancel());
</script>

<template>
  <section class="admin-members-view">
    <s-flex :size="[24, 12]" class="head" justify="space-between" wrap>
      <s-input
        v-model:value="search"
        :loading="loading.loading"
        class="search"
        clearable
        placeholder="Pseudo, numéro, email ou nom"
        @update:value="handleSearch()">
        <template #prefix>
          <icon-search />
        </template>
      </s-input>
      <s-text v-if="store.total" depth="3">
        {{ store.total }} {{ store.total > 1 ? "membres" : "membre" }}
      </s-text>
    </s-flex>
    <admin-list
      :empty="!store.members.length"
      :failed="store.failed"
      :loading="loading.loading"
      empty-text="Aucun membre ne correspond."
      @retried="load()">
      <admin-member-item
        v-for="member in store.members"
        :key="member.id"
        :busy="saving.loading"
        :member="member"
        :roles="grantableRoles"
        @disabled-changed="saving.run(() => store.setDisabled(member, $event))"
        @role-changed="changeRole(member, $event)"
        @removed="removeMember(member)" />
    </admin-list>
    <s-pagination
      v-if="store.total > PAGE_SIZE"
      :item-count="store.total"
      :page="page"
      :page-size="PAGE_SIZE"
      class="pages"
      @update:page="handlePageChange($event)" />
  </section>
</template>

<style lang="scss" scoped>
.admin-members-view {
  .head {
    margin-bottom: 1.25rem;
  }

  .search {
    flex: 1 1 18rem;
    max-width: 26rem;
  }

  .pages {
    justify-content: center;
    margin-top: 1.5rem;
  }
}
</style>
