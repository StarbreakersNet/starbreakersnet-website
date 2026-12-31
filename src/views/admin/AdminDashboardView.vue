<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import AdminLogTimeline from "@/components/AdminLogTimeline.vue";
import AdminPage from "@/components/AdminPage.vue";
import AdminRecord from "@/components/AdminRecord.vue";
import AdminStat from "@/components/AdminStat.vue";
import MemberAvatar from "@/components/MemberAvatar.vue";
import MemberStatusTag from "@/components/MemberStatusTag.vue";
import RecordSkeleton from "@/components/RecordSkeleton.vue";
import SignupsChart from "@/components/SignupsChart.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SText from "@/components/c/sText.vue";
import { useLoader } from "@/composables/useLoader";
import { useAdminAppsStore } from "@/stores/adminApps";
import { useAdminDashboardStore } from "@/stores/adminDashboard";
import { useAdminGalleryStore } from "@/stores/adminGallery";
import { useAdminSlidesStore } from "@/stores/adminSlides";
import { useMembersStore } from "@/stores/members";
import { useUserStore } from "@/stores/user";
import type { Member } from "@/types/Member";
import { formatRelativeDate } from "@/utils/dateFormat";
import { formatUserTag } from "@/utils/userTag";

const RECENT_MEMBERS_MAX = 5;

const user = useUserStore();
const dashboard = useAdminDashboardStore();
const adminSlides = useAdminSlidesStore();
const adminApps = useAdminAppsStore();
const adminGallery = useAdminGalleryStore();
const members = useMembersStore();

const recentMembers = ref<Member[]>([]);

const loadingMembers = useLoader();
const loadingContents = useLoader();

const stats = computed(() => [
  ...(user.can("members.read")
    ? [
        {
          label: "Membres",
          value: dashboard.members?.total,
          detail: `${dashboard.members?.recent ?? 0} de plus en 30 jours`,
          to: { name: "admin-members" },
          loading: loadingMembers.loading,
        },
        {
          label: "Actifs cette semaine",
          value: dashboard.members?.active,
          detail: "Connectés ces 7 derniers jours",
          to: { name: "admin-members", query: { sort: "-lastSignInAt" } },
          loading: loadingMembers.loading,
        },
      ]
    : []),
  ...(user.can("slides")
    ? [countOnline("Diapos en ligne", adminSlides.slides, "admin-slides")]
    : []),
  ...(user.can("apps") ? [countOnline("Apps en ligne", adminApps.apps, "admin-apps")] : []),
  ...(user.can("gallery")
    ? [
        {
          label: "Médias à valider",
          value: adminGallery.counts?.pending,
          detail: `${adminGallery.counts?.published ?? 0} dans la galerie`,
          to: { name: "admin-gallery" },
          loading: loadingContents.loading && !adminGallery.counts,
        },
      ]
    : []),
]);

function countOnline(label: string, items: { published: boolean }[], routeName: string) {
  const online = items.filter(({ published }) => published).length;
  const hidden = items.length - online;

  return {
    label,
    value: online,
    detail: hidden ? `${hidden} masquée${hidden > 1 ? "s" : ""}` : "Aucune masquée",
    to: { name: routeName },
    loading: loadingContents.loading && !items.length,
  };
}

async function loadMembers() {
  const [found] = await Promise.all([
    members.search({ sort: "-createdAt" }),
    dashboard.loadMembers(),
  ]);

  recentMembers.value = found.slice(0, RECENT_MEMBERS_MAX);
}

async function loadContents() {
  await Promise.all([
    user.can("slides") && adminSlides.load(),
    user.can("apps") && adminApps.load(),
    user.can("gallery") && adminGallery.loadCounts(),
  ]);
}

onMounted(() =>
  Promise.all([
    user.can("members.read") && loadingMembers.run(loadMembers),
    loadingContents.run(loadContents),
  ])
);
</script>

<template>
  <admin-page title="Tableau de bord">
    <s-flex :size="16" vertical>
      <div v-if="stats.length" class="stats">
        <admin-stat v-for="stat in stats" :key="stat.label" v-bind="stat" />
      </div>
      <div class="columns">
        <s-flex v-if="user.can('members.read')" :size="16" class="column" vertical>
          <s-card size="small" title="Inscriptions par semaine">
            <signups-chart :loading="loadingMembers.loading" :weeks="dashboard.members?.signups" />
          </s-card>
          <s-card size="small" title="Derniers inscrits">
            <template #header-extra>
              <router-link :to="{ name: 'admin-members' }" class="more">
                Tous les membres
              </router-link>
            </template>
            <template #default>
              <s-flex v-if="loadingMembers.loading" :size="12" vertical>
                <record-skeleton
                  v-for="index in RECENT_MEMBERS_MAX"
                  :key="index"
                  :index="index"
                  :media="{ width: '2rem', height: '2rem', round: true }"
                  detailed />
              </s-flex>
              <s-flex v-else :size="12" vertical>
                <s-flex
                  v-for="member in recentMembers"
                  :key="member.id"
                  :size="12"
                  :wrap="false"
                  justify="space-between">
                  <admin-record
                    :detail="formatRelativeDate(member.createdAt)"
                    :title="`${member.username}${formatUserTag(member.tag)}`"
                    :to="{ name: 'admin-member', params: { memberId: member.id } }">
                    <template #media>
                      <member-avatar :name="member.username" />
                    </template>
                  </admin-record>
                  <member-status-tag :member="member" />
                </s-flex>
              </s-flex>
            </template>
          </s-card>
        </s-flex>
        <s-card v-if="user.can('log')" size="small" title="Activité récente">
          <template #header-extra>
            <router-link :to="{ name: 'admin-log' }" class="more">Tout le journal</router-link>
          </template>
          <template #default>
            <admin-log-timeline named />
          </template>
        </s-card>
      </div>
      <s-text v-if="!stats.length" depth="3">
        Choisissez un module dans la navigation pour commencer.
      </s-text>
    </s-flex>
  </admin-page>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10.5rem, 1fr));
  gap: 1rem;
}

.columns {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: flex-start;

  > * {
    flex: 1 1 20rem;
    min-width: 0;
  }

  > .column {
    flex-grow: 1.8;
  }
}

.more {
  font-size: 0.8125rem;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

@media (max-width: variables.$sn-phone) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
}
</style>
