import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { useCatalogStore } from "@/stores/catalog";
import type { AdminSlide } from "@/types/AdminSlide";
import type { MediaValue } from "@/types/MediaValue";
import type { SlideDraft } from "@/types/SlideDraft";
import { createId } from "@/utils/id";
import { moveItem } from "@/utils/moveItem";
import { toDraftSlide } from "@/utils/slideDraft";
import { type SlideRow, toAdminSlide } from "@/utils/slideRow";
import { supabase } from "@/utils/supabaseClient";

const ONE_YEAR = "31536000";

// Diapos du carrousel vues par le back office, masquées comprises
export const useAdminSlidesStore = defineStore("adminSlides", () => {
  const message = useAppMessage();
  const catalog = useCatalogStore();

  const files = supabase.storage.from("slides");

  const slides = ref<AdminSlide[]>([]);
  const failed = ref(false);

  async function load() {
    const { data, error } = await supabase
      .from("slides")
      .select("*")
      .order("position")
      .overrideTypes<SlideRow[]>();

    failed.value = !!error;
    if (data) {
      slides.value = data.map(toAdminSlide);
    }
  }

  async function move(index: number, step: -1 | 1) {
    const previous = slides.value;

    slides.value = moveItem(previous, index, step);
    const { error } = await supabase.rpc("reorder_slides", {
      slide_ids: slides.value.map(slide => slide.id),
    });

    if (error) {
      slides.value = previous;
      message.error("Impossible de changer l'ordre des diapos");
    } else {
      await catalog.loadSlides();
    }
  }

  // single() : sans le droit, la base ne modifie aucune ligne et ne renvoie pas d'erreur
  async function setPublished(slide: AdminSlide, published: boolean) {
    const { error } = await supabase
      .from("slides")
      .update({ published })
      .eq("id", slide.id)
      .select("id")
      .single();

    if (error) {
      message.error("Impossible de modifier la diapo");
    } else {
      slide.published = published;
      await catalog.loadSlides();
    }
  }

  // Sous un nom jamais réutilisé : le navigateur des visiteurs peut garder le fichier un an
  async function uploadMedia({ src, file }: MediaValue) {
    if (!file) {
      return src;
    }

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
  async function removeFiles(sources: (string | null)[]) {
    const folder = files.getPublicUrl("").data.publicUrl;
    const paths = sources
      .filter(source => source !== null)
      .filter(source => source.startsWith(folder))
      .map(source => source.slice(folder.length).replace(/^\//, ""));

    if (paths.length) {
      const { error } = await files.remove(paths);

      if (error) {
        console.warn("Fichiers de diapo non supprimés", error);
      }
    }
  }

  async function remove(slide: AdminSlide) {
    const { error } = await supabase
      .from("slides")
      .delete()
      .eq("id", slide.id)
      .select("id")
      .single();

    if (error) {
      message.error("Impossible de supprimer la diapo");
    } else {
      slides.value = slides.value.filter(({ id }) => id !== slide.id);
      message.success("Diapo supprimée");
      await Promise.all([removeFiles([slide.videoSrc, slide.subjectSrc]), catalog.loadSlides()]);
    }
  }

  async function uploadDraft(draft: SlideDraft) {
    const [video, subject] = await Promise.allSettled([
      uploadMedia(draft.video),
      uploadMedia(draft.subject),
    ]);

    if (video.status === "fulfilled" && subject.status === "fulfilled") {
      return { video: video.value, subject: subject.value };
    }

    const sent = [
      draft.video.file && video.status === "fulfilled" ? video.value : null,
      draft.subject.file && subject.status === "fulfilled" ? subject.value : null,
    ];

    await removeFiles(sent);
    return null;
  }

  function writeRow(values: object, slide?: AdminSlide) {
    const table = supabase.from("slides");
    const query = slide
      ? table.update(values).eq("id", slide.id)
      : table.insert({ ...values, position: slides.value.length + 1 });

    return query.select().single<SlideRow>();
  }

  /** Enregistre une diapo, nouvelle si `slide` est absent, et la renvoie si tout s'est bien passé */
  async function save(draft: SlideDraft, slide?: AdminSlide): Promise<AdminSlide | null> {
    const content = toDraftSlide(draft, slide);
    // Un sujet que la disposition choisie ne montre pas n'est pas envoyé
    const subject = content.subjectSrc ? draft.subject : { src: null, file: null };
    const sources = await uploadDraft({ ...draft, subject });

    if (!sources) {
      message.error("Impossible d'envoyer les fichiers");
      return null;
    }

    const { data, error } = await writeRow(
      {
        published: draft.published,
        title: content.title,
        description: content.description,
        layout: content.layout,
        color: content.color,
        video_src: sources.video,
        subject_src: sources.subject,
        actions: content.actions,
      },
      slide
    );
    const previousSources = [slide?.videoSrc ?? null, slide?.subjectSrc ?? null];
    const newSources = [sources.video, sources.subject];

    if (error) {
      message.error("Impossible d'enregistrer la diapo");
      await removeFiles(newSources.filter(source => !previousSources.includes(source)));
      return null;
    }

    message.success("Diapo enregistrée");
    await Promise.all([
      removeFiles(previousSources.filter(source => !newSources.includes(source))),
      load(),
      catalog.loadSlides(),
    ]);
    return toAdminSlide(data);
  }

  return {
    slides,
    failed,
    load,
    move,
    setPublished,
    remove,
    save,
  };
});
