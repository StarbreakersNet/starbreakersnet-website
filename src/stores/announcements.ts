import { defineStore } from "pinia";
import { ref } from "vue";
import type { Announcement } from "@/types/Announcement";
import { type AnnouncementRow, toAnnouncement } from "@/utils/announcementRow";
import { getAnnouncementState } from "@/utils/announcementState";
import { readClosedAnnouncements, writeClosedAnnouncements } from "@/utils/closedAnnouncements";
import { supabase } from "@/utils/supabaseClient";

// Annonces de l'accueil, la première à montrer en tête
export const useAnnouncementsStore = defineStore("announcements", () => {
  const announcements = ref<Announcement[]>([]);
  const closed = ref(readClosedAnnouncements());

  async function load() {
    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .eq("published", true)
      .order("important", { ascending: false })
      .order("starts_at", { ascending: false })
      .overrideTypes<AnnouncementRow[]>();

    if (error) {
      console.warn("Annonces de l'accueil", error);
    } else {
      announcements.value = data.map(toAnnouncement);
    }
  }

  /** L'annonce à montrer : une seule à la fois */
  function findCurrent(now: Date) {
    return announcements.value.find(
      announcement =>
        getAnnouncementState(announcement, now) === "online" &&
        closed.value[announcement.id] !== announcement.text
    );
  }

  function close({ id, text }: Announcement) {
    const known = announcements.value.filter(item => closed.value[item.id]);

    closed.value = {
      ...Object.fromEntries(known.map(item => [item.id, closed.value[item.id]!])),
      [id]: text,
    };
    writeClosedAnnouncements(closed.value);
  }

  return {
    load,
    findCurrent,
    close,
  };
});
