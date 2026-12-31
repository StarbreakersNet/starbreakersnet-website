import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type { Capture, GalleryItem } from "@/types/GalleryItem";
import { type GalleryRow, toGalleryItem } from "@/utils/galleryRow";
import { supabase } from "@/utils/supabaseClient";

const PAGE_SIZE = 24;
/** Code de Postgres pour un identifiant mal formé */
const INVALID_ID = "22P02";
const THUMBNAIL_WIDTH = 720;
/** En secondes */
const PENDING_URL_DURATION = 3600;

// Médias publiés, vus par les visiteurs
export const useGalleryStore = defineStore("gallery", () => {
  const files = supabase.storage.from("gallery");

  const items = ref<GalleryItem[]>([]);
  const games = ref<string[]>([]);
  /** Jeu affiché, vide pour tous */
  const game = ref("");
  const total = ref(0);
  const failed = ref(false);
  const isLoaded = ref(false);

  const hasMore = computed(() => items.value.length < total.value);

  let lastRequest = 0;

  async function fetchFrom(start: number) {
    const request = ++lastRequest;
    let query = supabase
      .from("gallery_feed")
      .select("*", { count: "exact" })
      .eq("status", "published");

    if (game.value) {
      query = query.eq("game", game.value);
    }

    const { data, error, count } = await query
      .order("reviewed_at", { ascending: false })
      .order("id")
      .range(start, start + PAGE_SIZE - 1)
      .overrideTypes<GalleryRow[]>();

    // La réponse d'un autre jeu, choisi entre-temps, arrive parfois après
    if (request === lastRequest) {
      failed.value = !!error;
      if (data) {
        items.value = [...items.value.slice(0, start), ...data.map(toGalleryItem)];
        total.value = count ?? items.value.length;
        isLoaded.value = true;
      }
    }
  }

  async function loadGames() {
    const { data } = await supabase.rpc("list_gallery_games");

    games.value = (data as string[] | null) ?? [];
  }

  async function load(newGame: string) {
    if (newGame !== game.value) {
      game.value = newGame;
      isLoaded.value = false;
    }
    await Promise.all([fetchFrom(0), loadGames()]);
  }

  function loadMore() {
    return fetchFrom(items.value.length);
  }

  /** Un média ouvert par son adresse, qui n'est peut-être pas dans la liste */
  async function fetchOne(id: string): Promise<GalleryItem | null> {
    const { data, error } = await supabase
      .from("gallery_feed")
      .select()
      .eq("status", "published")
      .eq("id", id)
      .maybeSingle<GalleryRow>();

    if (error && error.code !== INVALID_ID) {
      console.warn("Média de la galerie", error);
    }

    return data ? toGalleryItem(data) : null;
  }

  function getThumbnailSize({ width, height }: Capture) {
    const thumbnailWidth = Math.min(width, THUMBNAIL_WIDTH);

    // Sans la hauteur, Supabase garde celle de l'original et rogne l'image
    return { width: thumbnailWidth, height: Math.round((height * thumbnailWidth) / width) };
  }

  /** Adresse d'une capture publiée */
  function getCaptureUrl(capture: Capture, thumbnail = false) {
    const transform = thumbnail ? getThumbnailSize(capture) : undefined;

    return files.getPublicUrl(capture.path, { transform }).data.publicUrl;
  }

  /** Adresse provisoire d'une capture en attente, pour son auteur et la modération */
  async function fetchPendingUrl(capture: Capture, thumbnail = false) {
    const transform = thumbnail ? getThumbnailSize(capture) : undefined;
    const { data } = await supabase.storage
      .from("gallery-pending")
      .createSignedUrl(capture.path, PENDING_URL_DURATION, { transform });

    return data?.signedUrl ?? "";
  }

  return {
    items,
    games,
    game,
    hasMore,
    failed,
    isLoaded,
    load,
    loadGames,
    loadMore,
    fetchOne,
    getCaptureUrl,
    fetchPendingUrl,
  };
});
