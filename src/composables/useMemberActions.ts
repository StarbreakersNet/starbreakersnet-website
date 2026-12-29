import { useConfirm } from "@/composables/useConfirm";
import { useMembersStore } from "@/stores/members";
import { useUserStore } from "@/stores/user";
import type { Member } from "@/types/Member";

/** Actions sur les membres, avec leur confirmation, communes à la liste et à la fiche */
export function useMemberActions() {
  const confirm = useConfirm();
  const members = useMembersStore();
  const user = useUserStore();

  // La base refuse aussi un membre qui a encore un profil de droits
  function isOpen(member: Member) {
    return !member.roleId && member.id !== user.infos.me?.id;
  }

  function canDisable(member: Member) {
    return user.can("members.disable") && isOpen(member);
  }

  function canRemove(member: Member) {
    return user.can("members.delete") && isOpen(member);
  }

  async function disable(targets: Member[]) {
    const confirmed = await confirm({
      title:
        targets.length === 1
          ? `Désactiver ${targets[0]!.username} ?`
          : `Désactiver ${targets.length} comptes ?`,
      content:
        "Plus de connexion possible, jusqu'à la réactivation. Une session ouverte se ferme en une heure au plus.",
      action: "Désactiver",
      danger: true,
    });

    if (confirmed) {
      await Promise.all(targets.map(member => members.setDisabled(member, true)));
    }
  }

  /** Désactive ces membres, ou réactive celui qui est seul et déjà désactivé */
  async function toggleDisabled(targets: Member[]) {
    const active = targets.filter(({ disabled }) => !disabled);

    if (active.length) {
      await disable(active);
    } else {
      await Promise.all(targets.map(member => members.setDisabled(member, false)));
    }
  }

  async function remove(member: Member) {
    const confirmed = await confirm({
      title: `Supprimer ${member.username} ?`,
      content: "Le compte et ses widgets seront supprimés définitivement.",
      action: "Supprimer",
      danger: true,
    });

    return confirmed && (await members.remove(member));
  }

  return { canDisable, canRemove, toggleDisabled, remove };
}
