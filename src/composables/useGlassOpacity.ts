import { useThemeVars } from "naive-ui";
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";
import type { AdaptiveThickness } from "@/types/GlassThickness";
import { readBackdropLuminance } from "@/utils/backdropLuminance";

const MEASURE_INTERVAL = 1000;

// La plus gênante des dernières mesures compte : le verre suit une vidéo sans varier à chaque plan
const KEPT_MEASURES = 5;

// Sans flou, un petit détail de l'image suffit à gêner la lecture : il faut le voir
const COLUMNS: Record<AdaptiveThickness, number> = { thin: 4, medium: 16 };

/**
 * Opacité du voile d'un verre : la normale du thème, un peu plus quand le fond gêne la lecture.
 * Sans épaisseur, rien n'est mesuré.
 */
export function useGlassOpacity(
  panel: Readonly<Ref<HTMLElement | null>>,
  getOptions: () => { thickness: AdaptiveThickness | null; ignoreMedia: boolean }
) {
  const themeVars = useThemeVars();

  // De 0, le texte se lit bien, à 1
  const difficulties = ref<number[]>([]);

  const opacity = computed(() => {
    const { normal, max } = themeVars.value.glass.opacity[getOptions().thickness ?? "thin"];

    return normal + (max - normal) * Math.max(0, ...difficulties.value);
  });

  function getDifficulty(luminance: number) {
    const { easy, hard } = themeVars.value.glass.luminance;

    return Math.min(1, Math.max(0, (easy - luminance) / (easy - hard)));
  }

  function addDifficulty(difficulty: number) {
    difficulties.value = [...difficulties.value, difficulty].slice(-KEPT_MEASURES);
  }

  function measure() {
    const { thickness, ignoreMedia } = getOptions();

    if (panel.value && thickness && !document.hidden) {
      const luminances = readBackdropLuminance(panel.value, COLUMNS[thickness], ignoreMedia);

      // Fond illisible, comme la vidéo d'un autre site : dans le doute, le plus couvrant
      if (!luminances) {
        addDifficulty(1);
      } else if (luminances.length) {
        addDifficulty(Math.max(...luminances.map(getDifficulty)));
      }
    }
  }

  const timer = setInterval(measure, MEASURE_INTERVAL);

  onMounted(measure);
  onBeforeUnmount(() => clearInterval(timer));

  watch([themeVars, () => getOptions().thickness], () => {
    difficulties.value = [];
    measure();
  });

  return opacity;
}
