import { defineStore } from "pinia";
import type { MediaValue } from "@/types/MediaValue";
import { createId } from "@/utils/id";
import { supabase } from "@/utils/supabaseClient";

const ONE_YEAR = "31536000";

/** Un espace de fichiers public par module, créé par sa migration */
type Bucket = "slides" | "events";

// Fichiers envoyés depuis le back office
export const useFilesStore = defineStore("files", () => {
  /**
   * Envoie le fichier choisi et renvoie son adresse. Sous un nom jamais réutilisé : le navigateur des
   * visiteurs peut garder le fichier un an
   */
  async function upload(bucket: Bucket, { src, file }: MediaValue) {
    if (!file) {
      return src;
    }

    const files = supabase.storage.from(bucket);
    const path = `${createId()}.${file.type.split("/")[1]}`;
    const { error } = await files.upload(path, file, {
      cacheControl: ONE_YEAR,
      contentType: file.type,
    });

    if (error) {
      throw error;
    }

    return files.getPublicUrl(path).data.publicUrl;
  }

  /** Supprime les fichiers envoyés depuis /admin ; les autres adresses sont ignorées */
  async function remove(bucket: Bucket, sources: (string | null)[]) {
    const files = supabase.storage.from(bucket);
    const folder = files.getPublicUrl("").data.publicUrl;
    const paths = sources
      .filter(source => source !== null)
      .filter(source => source.startsWith(folder))
      .map(source => source.slice(folder.length).replace(/^\//, ""));

    if (paths.length) {
      const { error } = await files.remove(paths);

      if (error) {
        console.warn("Fichiers non supprimés", error);
      }
    }
  }

  return {
    upload,
    remove,
  };
});
