<script lang="ts" setup>
import { computed } from "vue";
import SFlex from "@/components/c/sFlex.vue";
import SH2 from "@/components/c/sH2.vue";
import SSkeleton from "@/components/c/sSkeleton.vue";
import STag from "@/components/c/sTag.vue";
import SText from "@/components/c/sText.vue";
import type { EventMember } from "@/types/EventMember";
import { formatUserTag } from "@/utils/userTag";

const { members } = defineProps<{
  /** Absents tant qu'ils se chargent */
  members?: EventMember[];
}>();

const groups = computed(() =>
  [
    { title: "Inscrits", members: members?.filter(({ waiting }) => !waiting) ?? [] },
    { title: "Liste d'attente", members: members?.filter(({ waiting }) => waiting) ?? [] },
  ].filter(group => group.members.length)
);
</script>

<template>
  <s-flex :size="24" class="event-members" vertical>
    <s-skeleton v-if="!members" text width="12rem" />
    <s-flex v-for="{ title, members: listed } in groups" :key="title" :size="12" vertical>
      <s-h2 class="title">{{ title }}</s-h2>
      <s-flex :size="8" wrap>
        <s-tag
          v-for="{ username, tag, mine } in listed"
          :key="`${username}${tag}`"
          :bordered="false"
          :type="mine ? 'primary' : 'default'"
          round>
          {{ username }}
          <s-text v-if="!mine" depth="3">{{ formatUserTag(tag) }}</s-text>
          <template v-else>{{ formatUserTag(tag) }}</template>
        </s-tag>
      </s-flex>
    </s-flex>
  </s-flex>
</template>

<style lang="scss" scoped>
.event-members {
  .title {
    margin: 0;
    font-size: 1.375rem;
  }
}
</style>
