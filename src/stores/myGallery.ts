import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import type { GalleryDraft } from "@/types/GalleryDraft";
import type { GalleryItem } from "@/types/GalleryItem";
import { encodeCapture } from "@/utils/captureFile";
import { parseClipLink } from "@/utils/clips";
import { type GalleryRow, toGalleryItem } from "@/utils/galleryRow";
import { createId } from "@/utils/id";
import { supabase } from "@/utils/supabaseClient";

/** La limite de la base */
export const PENDING_MAX = 10;
const ONE_YEAR = "31536000";

function getBucket({ status }: GalleryItem) {
  return status === "published" ? "gallery" : "gallery-pending";
}

// Les envois du membre connecté
export const useMyGalleryStore = defineStore("myGallery", () => {
  const message = useAppMessage();
  const pendingFiles = supabase.storage.from("gallery-pending");

  const items = ref<GalleryItem[]>([]);
  const failed = ref(false);

  const pendingCount = computed(() => items.value.filter(item => item.status === "pending").length);

  async function load() {
    const { data, error } = await supabase
      .from("gallery_feed")
      .select()
      .eq("is_mine", true)
      .order("created_at", { ascending: false })
      .overrideTypes<GalleryRow[]>();

    failed.value = !!error;
    if (data) {
      items.value = data.map(toGalleryItem);
    }
  }

  async function insertRow(values: object) {
    const { error } = await supabase.from("gallery_items").insert(values);

    return !error;
  }

  async function sendCapture({ title, game, file }: GalleryDraft) {
    const encoded = await encodeCapture(file!);

    if (!encoded) {
      message.error("Votre navigateur ne lit pas cette image. Essayez en JPEG ou en PNG");
      return false;
    }

    const path = `${createId()}.jpg`;
    const { error } = await pendingFiles.upload(path, encoded.file, {
      cacheControl: ONE_YEAR,
      contentType: "image/jpeg",
    });
    const { width, height } = encoded;
    const sent = !error && (await insertRow({ title, game, file_path: path, width, height }));

    if (!error && !sent) {
      await pendingFiles.remove([path]);
    }
    if (!sent) {
      message.error("Impossible d'envoyer cette capture");
    }

    return sent;
  }

  async function sendClip({ title, game, link }: GalleryDraft) {
    const clip = parseClipLink(link)!;
    const sent = await insertRow({ title, game, clip_provider: clip.provider, clip_id: clip.id });

    if (!sent) {
      message.error("Impossible d'envoyer ce clip");
    }

    return sent;
  }

  async function send(draft: GalleryDraft) {
    const values = { ...draft, title: draft.title.trim(), game: draft.game.trim() };
    const sent = await (draft.kind === "capture" ? sendCapture(values) : sendClip(values));

    if (sent) {
      message.success("Envoyé ! Il sera publié après validation");
      await load();
    }

    return sent;
  }

  // Le fichier d'abord : une fois la ligne supprimée, plus rien ne dit qu'il est à ce membre
  async function removeFiles(targets: GalleryItem[]) {
    const results = await Promise.all(
      (["gallery-pending", "gallery"] as const).map(async bucket => {
        const paths = targets
          .filter(item => getBucket(item) === bucket)
          .flatMap(({ capture }) => (capture ? [capture.path] : []));

        return paths.length ? supabase.storage.from(bucket).remove(paths) : { error: null };
      })
    );

    return results.every(({ error }) => !error);
  }

  async function removeAll(targets: GalleryItem[]) {
    if (!targets.length) {
      return true;
    }

    const ids = targets.map(({ id }) => id);

    if (!(await removeFiles(targets))) {
      return false;
    }

    const { error } = await supabase.from("gallery_items").delete().in("id", ids);

    return !error;
  }

  async function remove(item: GalleryItem) {
    if (await removeAll([item])) {
      message.success("Envoi supprimé");
    } else {
      message.error("Impossible de supprimer cet envoi");
    }
    await load();
  }

  /** Avant la suppression du compte */
  async function clear() {
    await load();

    return !failed.value && (await removeAll(items.value));
  }

  return {
    items,
    failed,
    pendingCount,
    load,
    send,
    remove,
    clear,
  };
});
