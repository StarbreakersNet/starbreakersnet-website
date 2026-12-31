import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import type { AgendaEvent } from "@/types/AgendaEvent";
import type { EventMember } from "@/types/EventMember";
import { EVENT_COLUMNS, type EventRow, toEvent } from "@/utils/eventRow";
import { supabase } from "@/utils/supabaseClient";

interface MemberRow {
  username: string;
  tag: number;
  waiting: boolean;
  mine: boolean;
  member_id: string | null;
}

const EVENTS_MAX = 100;
/** Code de Postgres pour un identifiant mal formé */
const INVALID_ID = "22P02";

// Événements en ligne, vus par les visiteurs
export const useEventsStore = defineStore("events", () => {
  const message = useAppMessage();

  const events = ref<AgendaEvent[]>([]);
  const failed = ref(false);
  /** Tout l'agenda est là, et pas seulement une fiche ouverte par son adresse */
  const isLoaded = ref(false);

  async function load() {
    const { data, error } = await supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .eq("published", true)
      .order("starts_at", { ascending: false })
      .limit(EVENTS_MAX)
      .overrideTypes<EventRow[]>();

    failed.value = !!error;
    if (data) {
      events.value = data.map(toEvent);
      isLoaded.value = true;
    }
  }

  /** Met à jour un seul événement, trop ancien peut-être pour être dans l'agenda */
  async function loadOne(id: string) {
    const { data, error } = await supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .eq("published", true)
      .eq("id", id)
      .maybeSingle<EventRow>();

    failed.value = !!error && error.code !== INVALID_ID;
    if (!failed.value) {
      const others = events.value.filter(event => event.id !== id);

      events.value = data ? [...others, toEvent(data)] : others;
    }
  }

  /** Les inscrits d'un événement, ou null s'ils ne se chargent pas. Réservé aux membres connectés */
  async function fetchMembers(eventId: string): Promise<EventMember[] | null> {
    const { data, error } = await supabase.rpc("list_event_members", { of_event: eventId });

    if (error) {
      message.error("Impossible de charger les inscrits");
      return null;
    }

    return (data as MemberRow[]).map(({ username, tag, waiting, mine, member_id }) => ({
      username,
      tag,
      waiting,
      mine,
      memberId: member_id,
    }));
  }

  async function register(eventId: string) {
    const { error } = await supabase.from("event_registrations").insert({ event_id: eventId });

    if (error) {
      message.error("Impossible de vous inscrire");
    } else {
      message.success("Inscription enregistrée");
    }
  }

  // La base ne laisse supprimer que sa propre inscription
  async function unregister(eventId: string) {
    const { error } = await supabase.from("event_registrations").delete().eq("event_id", eventId);

    if (error) {
      message.error("Impossible de vous désinscrire");
    } else {
      message.success("Vous n'êtes plus sur la liste");
    }
  }

  return {
    events,
    failed,
    isLoaded,
    load,
    loadOne,
    fetchMembers,
    register,
    unregister,
  };
});
