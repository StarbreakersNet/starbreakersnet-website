import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import type { Announcement } from "@/types/Announcement";
import type { AnnouncementDraft } from "@/types/AnnouncementDraft";
import { toAnnouncementRow } from "@/utils/announcementDraft";
import { type AnnouncementRow, toAnnouncement } from "@/utils/announcementRow";
import { supabase } from "@/utils/supabaseClient";

// Annonces vues par le back office, brouillons et programmées compris
export const useAdminAnnouncementsStore = defineStore("adminAnnouncements", () => {
  const message = useAppMessage();

  const announcements = ref<Announcement[]>([]);
  const failed = ref(false);

  async function load() {
    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .order("starts_at", { ascending: false })
      .overrideTypes<AnnouncementRow[]>();

    failed.value = !!error;
    if (data) {
      announcements.value = data.map(toAnnouncement);
    }
  }

  // single() : sans le droit, la base ne modifie aucune ligne et ne renvoie pas d'erreur
  async function setPublished(announcement: Announcement, published: boolean) {
    const { error } = await supabase
      .from("announcements")
      .update({ published })
      .eq("id", announcement.id)
      .select("id")
      .single();

    if (error) {
      message.error("Impossible de modifier l'annonce");
    } else {
      announcement.published = published;
    }
  }

  async function remove({ id }: Announcement) {
    const { error } = await supabase
      .from("announcements")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {
      message.error("Impossible de supprimer l'annonce");
    } else {
      announcements.value = announcements.value.filter(item => item.id !== id);
      message.success("Annonce supprimée");
    }
  }

  function writeRow(values: object, announcement?: Announcement) {
    const table = supabase.from("announcements");
    const query = announcement
      ? table.update(values).eq("id", announcement.id)
      : table.insert(values);

    return query.select().single<AnnouncementRow>();
  }

  /** Enregistre une annonce, nouvelle si `announcement` est absent, et la renvoie si tout s'est bien passé */
  async function save(
    draft: AnnouncementDraft,
    announcement?: Announcement
  ): Promise<Announcement | null> {
    const { data, error } = await writeRow(toAnnouncementRow(draft), announcement);

    if (error) {
      message.error("Impossible d'enregistrer l'annonce");
      return null;
    }

    message.success("Annonce enregistrée");
    await load();
    return toAnnouncement(data);
  }

  return {
    announcements,
    failed,
    load,
    setPublished,
    remove,
    save,
  };
});
