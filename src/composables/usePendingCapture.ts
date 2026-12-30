import { ref, watch } from "vue";
import { useGalleryStore } from "@/stores/gallery";
import type { GalleryItem } from "@/types/GalleryItem";

/** Adresse provisoire de la capture d'un média en attente. Vide si le fichier n'existe plus, absente avant la réponse */
export function usePendingCapture(getItem: () => GalleryItem, thumbnail = false) {
  const gallery = useGalleryStore();

  const url = ref<string>();

  watch(
    () => (getItem().status === "pending" ? getItem().capture?.path : undefined),
    async path => {
      url.value = undefined;
      if (path) {
        url.value = await gallery.fetchPendingUrl(getItem().capture!, thumbnail);
      }
    },
    { immediate: true }
  );

  return url;
}
