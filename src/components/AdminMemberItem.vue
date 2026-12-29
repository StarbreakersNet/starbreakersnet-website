<script lang="ts" setup>
import { IconLock, IconLockOpen, IconTrash } from "@tabler/icons-vue";
import { DateTime } from "luxon";
import { computed } from "vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SPopconfirm from "@/components/c/sPopconfirm.vue";
import STag from "@/components/c/sTag.vue";
import SText from "@/components/c/sText.vue";
import { useUserStore } from "@/stores/user";
import type { Member } from "@/types/Member";
import { APP_LOCALE } from "@/utils/locale";
import { formatUserTag } from "@/utils/userTag";

const { member, busy = false } = defineProps<{
  member: Member;
  /** Une action est en cours sur la liste */
  busy?: boolean;
}>();

const emit = defineEmits<{
  disabledChanged: [disabled: boolean];
  removed: [];
}>();

const user = useUserStore();

const contact = computed(() => {
  const fullName = [member.firstName, member.lastName].filter(Boolean).join(" ");

  return fullName ? `${member.email}, ${fullName}` : member.email;
});

const dates = computed(() => {
  const created = `Inscription le ${formatDate(member.createdAt)}`;

  return member.lastSignInAt
    ? `${created}, dernière connexion le ${formatDate(member.lastSignInAt)}`
    : `${created}, jamais de connexion`;
});

function formatDate(date: string) {
  return DateTime.fromISO(date).setLocale(APP_LOCALE).toLocaleString(DateTime.DATE_MED);
}
</script>

<template>
  <s-card class="admin-member-item" size="small">
    <s-flex :size="[24, 12]" justify="space-between" wrap>
      <div class="identity">
        <s-flex :size="[10, 6]" wrap>
          <s-text class="name" strong>
            {{ member.username }}
            <s-text class="number" depth="3">{{ formatUserTag(member.tag) }}</s-text>
          </s-text>
          <s-tag v-if="member.roleName" :bordered="false" round size="small" type="info">
            {{ member.roleName }}
          </s-tag>
          <s-tag v-if="member.disabled" :bordered="false" round size="small" type="error">
            Désactivé
          </s-tag>
          <s-tag v-if="!member.confirmed" :bordered="false" round size="small" type="warning">
            Email non confirmé
          </s-tag>
        </s-flex>
        <s-text class="detail" tag="p">
          {{ contact }}
        </s-text>
        <s-text class="detail" depth="3" tag="p">{{ dates }}</s-text>
      </div>
      <s-flex v-if="!member.roleId" :size="8" wrap>
        <template v-if="user.can('members.disable')">
          <s-button
            v-if="member.disabled"
            :disabled="busy"
            secondary
            size="small"
            @click="emit('disabledChanged', false)">
            <template #icon>
              <icon-lock-open />
            </template>
            Réactiver
          </s-button>
          <s-popconfirm
            v-else
            negative-text="Annuler"
            positive-text="Désactiver"
            @positive-click="emit('disabledChanged', true)">
            <template #trigger>
              <s-button :disabled="busy" secondary size="small">
                <template #icon>
                  <icon-lock />
                </template>
                Désactiver
              </s-button>
            </template>
            <div class="consequences">
              {{ member.username }} ne pourra plus se connecter, et ses appareils seront déconnectés
              d'ici une heure. Son compte est gardé, vous pourrez le réactiver.
            </div>
          </s-popconfirm>
        </template>
        <s-popconfirm
          v-if="user.can('members.delete')"
          :positive-button-props="{ type: 'error' }"
          negative-text="Annuler"
          positive-text="Supprimer définitivement"
          @positive-click="emit('removed')">
          <template #trigger>
            <s-button :disabled="busy" circle quaternary size="small">
              <template #icon>
                <icon-trash />
              </template>
            </s-button>
          </template>
          <div class="consequences">
            Le compte de {{ member.username }}, son profil et ses paramètres seront supprimés. Cette
            action est définitive.
          </div>
        </s-popconfirm>
      </s-flex>
    </s-flex>
  </s-card>
</template>

<style lang="scss" scoped>
.admin-member-item {
  .identity {
    flex: 1 1 18rem;
    min-width: 0;
  }

  .name {
    font-size: 1.125rem;
  }

  .number {
    font-weight: 400;
  }

  .detail {
    margin: 0.125rem 0 0;
    font-size: 0.9375rem;
    overflow-wrap: anywhere;
  }
}

.consequences {
  max-width: 20rem;
}
</style>
