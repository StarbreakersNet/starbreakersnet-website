import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { useCatalogStore } from "@/stores/catalog";
import type { AdminSlide } from "@/types/AdminSlide";
import { moveItem } from "@/utils/moveItem";
import { type SlideRow, toAdminSlide } from "@/utils/slideRow";
import { supabase } from "@/utils/supabaseClient";

// Diapos du carrousel vues par le back office, masquées comprises
export const useAdminSlidesStore = defineStore("adminSlides", () => {
  const message = useAppMessage();
  const catalog = useCatalogStore();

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
      await catalog.loadSlides();
    }
  }

  return {
    slides,
    failed,
    load,
    move,
    setPublished,
    remove,
  };
});
