import { defineStore } from "pinia";
import { ref } from "vue";
import type { AgendaEvent } from "@/types/AgendaEvent";
import { type EventRow, toEvent } from "@/utils/eventRow";
import { supabase } from "@/utils/supabaseClient";

const EVENTS_MAX = 100;
/** Code de Postgres pour un identifiant mal formé */
const INVALID_ID = "22P02";

// Événements en ligne, vus par les visiteurs
export const useEventsStore = defineStore("events", () => {
  const events = ref<AgendaEvent[]>([]);
  const failed = ref(false);
  /** Tout l'agenda est là, et pas seulement une fiche ouverte par son adresse */
  const isLoaded = ref(false);

  async function load() {
    const { data, error } = await supabase
      .from("events")
      .select("*")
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
      .select("*")
      .eq("published", true)
      .eq("id", id)
      .maybeSingle<EventRow>();

    failed.value = !!error && error.code !== INVALID_ID;
    if (!failed.value) {
      const others = events.value.filter(event => event.id !== id);

      events.value = data ? [...others, toEvent(data)] : others;
    }
  }

  return {
    events,
    failed,
    isLoaded,
    load,
    loadOne,
  };
});
