import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import type { Capture, GalleryItem, GalleryStatus } from "@/types/GalleryItem";
import { type GalleryRow, toGalleryItem } from "@/utils/galleryRow";
import { supabase } from "@/utils/supabaseClient";

export const GALLERY_PAGE_SIZE = 20;

export interface AdminGalleryQuery {
  search: string;
  status: GalleryStatus;
  page: number;
}

type Bucket = "gallery-pending" | "gallery";
type Texts = Pick<GalleryItem, "title" | "game">;

/** Guillemets autour du texte cherché : une virgule ou une parenthèse couperait le filtre */
function toSearchFilter(search: string) {
  const pattern = `"*${search.replace(/["\\]/g, "\\$&")}*"`;

  return ["title", "game", "author_username"].map(column => `${column}.ilike.${pattern}`).join(",");
}

// Galerie vue par la modération
export const useAdminGalleryStore = defineStore("adminGallery", () => {
  const message = useAppMessage();

  const items = ref<GalleryItem[]>([]);
  const total = ref(0);
  const counts = ref<Record<GalleryStatus, number>>();
  const failed = ref(false);

  let lastRequest = 0;

  async function load({ search, status, page }: AdminGalleryQuery) {
    const request = ++lastRequest;
    const start = (page - 1) * GALLERY_PAGE_SIZE;
    let query = supabase.from("gallery_feed").select("*", { count: "exact" }).eq("status", status);

    if (search.trim()) {
      query = query.or(toSearchFilter(search.trim()));
    }

    // Les envois en attente dans leur ordre d'arrivée, le reste du plus récent au plus ancien
    const { data, error, count } = await query
      .order(status === "pending" ? "created_at" : "reviewed_at", {
        ascending: status === "pending",
      })
      .order("id")
      .range(start, start + GALLERY_PAGE_SIZE - 1)
      .overrideTypes<GalleryRow[]>();

    // La réponse d'une recherche déjà remplacée par une autre arrive parfois après elle
    if (request === lastRequest) {
      failed.value = !!error;
      items.value = (data ?? []).map(toGalleryItem);
      total.value = count ?? 0;
    }
  }

  async function countStatus(status: GalleryStatus) {
    const { count } = await supabase
      .from("gallery_feed")
      .select("id", { count: "exact", head: true })
      .eq("status", status);

    return count ?? 0;
  }

  async function loadCounts() {
    const [pending, published, refused] = await Promise.all([
      countStatus("pending"),
      countStatus("published"),
      countStatus("refused"),
    ]);

    counts.value = { pending, published, refused };
  }

  async function fetchOne(id: string): Promise<GalleryItem | null> {
    const { data } = await supabase
      .from("gallery_feed")
      .select()
      .eq("id", id)
      .maybeSingle<GalleryRow>();

    return data ? toGalleryItem(data) : null;
  }

  /** Le plus ancien des envois en attente */
  async function fetchNextId(): Promise<string | null> {
    const { data } = await supabase
      .from("gallery_feed")
      .select("id")
      .eq("status", "pending")
      .order("created_at")
      .limit(1)
      .maybeSingle<{ id: string }>();

    return data?.id ?? null;
  }

  // single() : sans le droit, la base ne modifie aucune ligne et ne renvoie pas d'erreur
  async function updateRow(id: string, changes: object) {
    const { error } = await supabase
      .from("gallery_items")
      .update(changes)
      .eq("id", id)
      .select("id")
      .single();

    return !error;
  }

  async function moveFile({ path }: Capture, from: Bucket, to: Bucket) {
    const { error } = await supabase.storage.from(from).move(path, path, { destinationBucket: to });

    return !error;
  }

  async function removeFile({ capture, status }: GalleryItem) {
    if (capture) {
      const bucket: Bucket = status === "published" ? "gallery" : "gallery-pending";
      const { error } = await supabase.storage.from(bucket).remove([capture.path]);

      if (error) {
        console.warn("Fichier non supprimé", error);
      }
    }
  }

  async function save({ id }: GalleryItem, { title, game }: Texts) {
    const saved = await updateRow(id, { title, game });

    if (saved) {
      message.success("Média enregistré");
    } else {
      message.error("Impossible d'enregistrer ce média");
    }

    return saved;
  }

  /** Publie un envoi en attente, avec son titre et son jeu corrigés */
  async function publish({ id, capture }: GalleryItem, { title, game }: Texts) {
    if (capture && !(await moveFile(capture, "gallery-pending", "gallery"))) {
      message.error("Impossible de publier ce fichier. Son auteur l'a peut-être supprimé");
      return false;
    }

    const published = await updateRow(id, { title, game, status: "published" });

    if (published) {
      message.success("Média publié");
      await loadCounts();
    } else {
      message.error("Impossible de publier ce média");
      if (capture) {
        await moveFile(capture, "gallery", "gallery-pending");
      }
    }

    return published;
  }

  /** Refuse un envoi, ou retire un média publié : l'auteur garde la ligne, avec le motif */
  async function refuse(item: GalleryItem, refusal: string) {
    const refused = await updateRow(item.id, { status: "refused", refusal });

    if (refused) {
      message.success(item.status === "published" ? "Média retiré" : "Envoi refusé");
      await Promise.all([removeFile(item), loadCounts()]);
    } else {
      message.error("Impossible de refuser ce média");
    }

    return refused;
  }

  /** Oublie un envoi refusé, dont le fichier est déjà supprimé */
  async function remove({ id }: GalleryItem) {
    const { error } = await supabase
      .from("gallery_items")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {
      message.error("Impossible de supprimer cet envoi");
    } else {
      message.success("Envoi supprimé");
      await loadCounts();
    }

    return !error;
  }

  /** Supprime les fichiers que plus aucun média n'utilise */
  async function removeLeftovers() {
    const { data } = await supabase.rpc("list_gallery_leftovers");
    const leftovers = (data ?? []) as { bucket: Bucket; path: string }[];

    await Promise.all(
      (["gallery-pending", "gallery"] as const).map(async name => {
        const paths = leftovers.filter(({ bucket }) => bucket === name).map(({ path }) => path);

        if (paths.length) {
          await supabase.storage.from(name).remove(paths);
        }
      })
    );
  }

  return {
    items,
    total,
    counts,
    failed,
    load,
    loadCounts,
    fetchOne,
    fetchNextId,
    save,
    publish,
    refuse,
    remove,
    removeLeftovers,
  };
});
