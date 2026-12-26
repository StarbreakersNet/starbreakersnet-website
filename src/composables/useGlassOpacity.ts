import { useThemeVars } from "naive-ui";
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";
import { clearSnapshots, readBackdropLuminance } from "@/utils/backdropLuminance";

const MEASURE_INTERVAL = 1000;

// La plus gênante des dernières mesures compte : le verre suit une vidéo sans varier à chaque plan
const KEPT_MEASURES = 5;

// Tous les verres de la page se mesurent ensemble : leur fond commun n'est lu qu'une fois
const measures = new Set<() => void>();

let timer: ReturnType<typeof setInterval> | undefined;

function measureAll() {
  if (!document.hidden) {
    clearSnapshots();
    measures.forEach(measure => measure());
  }
}

function addMeasure(measure: () => void) {
  measures.add(measure);
  timer ??= setInterval(measureAll, MEASURE_INTERVAL);
}

function removeMeasure(measure: () => void) {
  measures.delete(measure);

  if (!measures.size) {
    clearInterval(timer);
    timer = undefined;
    clearSnapshots();
  }
}

/** Opacité du voile d'un verre : la normale du thème, un peu plus quand le fond gêne la lecture */
export function useGlassOpacity(
  panel: Readonly<Ref<HTMLElement | null>>,
  getOptions: () => { enabled: boolean; ignoreMedia: boolean }
) {
  const themeVars = useThemeVars();

  // De 0, le texte se lit bien, à 1
  const difficulties = ref<number[]>([]);

  const opacity = computed(() => {
    const { normal, max } = themeVars.value.glass.opacity;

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
    const { enabled, ignoreMedia } = getOptions();

    if (panel.value && enabled) {
      const luminances = readBackdropLuminance(panel.value, ignoreMedia);

      // Fond illisible, comme la vidéo d'un autre site : dans le doute, le plus couvrant
      if (!luminances) {
        addDifficulty(1);
      } else if (luminances.length) {
        addDifficulty(Math.max(...luminances.map(getDifficulty)));
      }
    }
  }

  onMounted(() => {
    measure();
    addMeasure(measure);
  });

  onBeforeUnmount(() => removeMeasure(measure));

  watch([themeVars, () => getOptions().enabled], () => {
    difficulties.value = [];
    measure();
  });

  return opacity;
}
