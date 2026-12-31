import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { useFilesStore } from "@/stores/files";
import type { AgendaEvent } from "@/types/AgendaEvent";
import type { EventDraft } from "@/types/EventDraft";
import type { MediaValue } from "@/types/MediaValue";
import { toEventRow } from "@/utils/eventDraft";
import { EVENT_COLUMNS, type EventRow, toEvent } from "@/utils/eventRow";
import { supabase } from "@/utils/supabaseClient";

// Événements vus par le back office, brouillons compris
export const useAdminEventsStore = defineStore("adminEvents", () => {
  const message = useAppMessage();
  const files = useFilesStore();

  const events = ref<AgendaEvent[]>([]);
  const failed = ref(false);

  async function load() {
    const { data, error } = await supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .order("starts_at", { ascending: false })
      .overrideTypes<EventRow[]>();

    failed.value = !!error;
    if (data) {
      events.value = data.map(toEvent);
    }
  }

  // single() : sans le droit, la base ne modifie aucune ligne et ne renvoie pas d'erreur
  async function updateEvent(
    event: AgendaEvent,
    changes: Partial<Pick<AgendaEvent, "published" | "cancelled">>
  ) {
    const { error } = await supabase
      .from("events")
      .update(changes)
      .eq("id", event.id)
      .select("id")
      .single();

    if (error) {
      message.error("Impossible de modifier l'événement");
    } else {
      events.value = events.value.map(item =>
        item.id === event.id ? { ...item, ...changes } : item
      );
    }
  }

  /** Un événement dupliqué garde l'image de l'original : elle n'est supprimée qu'avec le dernier des deux */
  async function removeUnusedImage(src: string | null) {
    if (src) {
      const { data } = await supabase.from("events").select("id").eq("image_src", src).limit(1);

      if (data?.length === 0) {
        await files.remove("events", [src]);
      }
    }
  }

  async function remove({ id, imageSrc }: AgendaEvent) {
    const { error } = await supabase.from("events").delete().eq("id", id).select("id").single();

    if (error) {
      message.error("Impossible de supprimer l'événement");
    } else {
      events.value = events.value.filter(event => event.id !== id);
      message.success("Événement supprimé");
      await removeUnusedImage(imageSrc);
    }
  }

  async function removeMember(event: AgendaEvent, memberId: string) {
    const { error } = await supabase.rpc("remove_event_member", {
      from_event: event.id,
      member_id: memberId,
    });

    if (error) {
      message.error("Impossible de retirer cet inscrit");
    } else {
      message.success("Inscription retirée");
      await load();
    }
  }

  async function uploadImage(image: MediaValue) {
    try {
      return { src: await files.upload("events", image) };
    } catch {
      return null;
    }
  }

  function writeRow(values: object, event?: AgendaEvent) {
    const table = supabase.from("events");
    const query = event ? table.update(values).eq("id", event.id) : table.insert(values);

    return query.select(EVENT_COLUMNS).single<EventRow>();
  }

  /** Enregistre un événement, nouveau si `event` est absent, et le renvoie si tout s'est bien passé */
  async function save(draft: EventDraft, event?: AgendaEvent): Promise<AgendaEvent | null> {
    const image = await uploadImage(draft.image);

    if (!image) {
      message.error("Impossible d'envoyer l'image");
      return null;
    }

    const { data, error } = await writeRow(toEventRow(draft, image.src), event);

    if (error) {
      message.error("Impossible d'enregistrer l'événement");
      await removeUnusedImage(image.src);
      return null;
    }

    message.success("Événement enregistré");
    await Promise.all([removeUnusedImage(event?.imageSrc ?? null), load()]);
    return toEvent(data);
  }

  return {
    events,
    failed,
    load,
    updateEvent,
    remove,
    removeMember,
    save,
  };
});
