<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import AnimatedWallpaper from "@/components/widgets/AnimatedWallpaper.vue";
import { createStill, isAnimatedImage } from "@/utils/animatedImage";
import { getMediaColor } from "@/utils/mediaColor";
import { fetchRandomPhoto, withReferral } from "@/utils/unsplash";
import { loadWallpaperFile } from "@/utils/wallpaperFile";
import { isStale, pickVideo, presetById, videoById } from "@/utils/wallpaper";
import { WALLPAPER_PRESETS } from "@/models/WallpaperPreset";
import { useAppMessage } from "@/composables/useAppMessage";
import { usePageColor } from "@/composables/usePageColor";
import { useUserStore } from "@/stores/user";
import { useWidgetsStore } from "@/stores/widgets";
import type {
  FileWallpaper,
  MediaKind,
  UnsplashWallpaper,
  VideosWallpaper,
} from "@/types/Wallpaper";
import SA from "@/components/c/sA.vue";
import SP from "@/components/c/sP.vue";

// Fond d'écran de Buroh, en plein écran derrière les widgets. Le dégradé par défaut reste dessous
// pendant le chargement d'une photo ou d'une vidéo, et en cas d'échec.

const store = useWidgetsStore();
const user = useUserStore();
const message = useAppMessage();
const themeVars = useThemeVars();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const wallpaper = computed(() => store.wallpaper);

// --- Dégradé (préréglage choisi, ou celui par défaut sous les médias)

const preset = computed(() => {
  const current = wallpaper.value;
  const { gradient, color } =
    current.source === "preset" ? presetById(current.preset) : WALLPAPER_PRESETS[0]!;
  const isLight = user.settings.theme === "light";

  return {
    gradient: (isLight && gradient.light) || gradient.dark,
    color: (isLight && color.light) || color.dark,
  };
});

const motion = computed(() => {
  const current = wallpaper.value;

  return current.source === "preset" ? (presetById(current.preset).motion ?? null) : null;
});

// --- Média affiché par-dessus

const fileUrl = ref<string | null>(null);
// Première image d'un GIF, affichée à sa place avec "Réduire les animations"
const still = ref<string | null>(null);
const loaded = ref(false);
const failed = ref(false);
const mediaColor = ref<string | null>(null);

const media = computed<{ kind: MediaKind; src: string } | null>(() => {
  const current = wallpaper.value;
  let result: { kind: MediaKind; src: string } | null = null;

  if (current.source === "videos") {
    const video = videoById(current.video?.id);

    result = video ? { kind: "video", src: video.src } : null;
  }

  if (current.source === "unsplash" && current.photo) {
    result = { kind: "image", src: current.photo.url };
  }

  if (current.source === "url") {
    result = { kind: current.kind, src: current.url };
  }

  if (current.source === "file" && fileUrl.value) {
    result = { kind: current.kind, src: fileUrl.value };
  }

  return result;
});

const color = computed(() => {
  const mediaShown = media.value && loaded.value && !failed.value;

  return mediaShown ? (mediaColor.value ?? themeVars.value.bodyColor) : preset.value.color;
});

usePageColor(color);

const credit = computed(() => {
  const current = wallpaper.value;

  return current.source === "unsplash" ? current.photo : null;
});

const videoCredit = computed(() => {
  const current = wallpaper.value;

  return current.source === "videos" ? (videoById(current.video?.id)?.credit ?? null) : null;
});

function showFile(file: Blob | null, name: string) {
  if (file) {
    fileUrl.value = URL.createObjectURL(file);
  } else {
    message.info(
      `Le fond d'écran "${name}" a été choisi sur un autre navigateur : choisissez à nouveau le fichier dans Fond d'écran pour l'afficher ici`,
      { duration: 8000 }
    );
  }
}

// Fichier de l'ordinateur, relu depuis le navigateur à chaque nouveau fichier choisi
async function readFile(current: FileWallpaper) {
  const file = await loadWallpaperFile(current.addedAt, current.name, store.ownerId);

  // Sinon, un autre fond a été choisi pendant la lecture
  if (wallpaper.value.source === "file" && wallpaper.value.addedAt === current.addedAt) {
    showFile(file, current.name);
  }
}

function handleFileChange() {
  const current = wallpaper.value;

  if (fileUrl.value) {
    URL.revokeObjectURL(fileUrl.value);
  }

  fileUrl.value = null;

  if (current.source === "file") {
    readFile(current);
  }
}

function handleMediaChange() {
  loaded.value = false;
  failed.value = false;
  still.value = null;
  mediaColor.value = null;
}

async function readMediaColor(element: HTMLImageElement | HTMLVideoElement) {
  const { src } = media.value!;
  const average = await getMediaColor(element);

  // Sinon, un autre fond a été choisi pendant la lecture
  if (media.value?.src === src) {
    mediaColor.value = average;
  }
}

function handleVideoLoaded(event: Event) {
  loaded.value = true;
  readMediaColor(event.target as HTMLVideoElement);
}

async function handleImageLoaded(event: Event) {
  const { src } = media.value!;

  readMediaColor(event.target as HTMLImageElement);

  // Avec "Réduire les animations", rien ne bouge avant de savoir si l'image est animée
  if (reducedMotion && !still.value) {
    const firstFrame = (await isAnimatedImage(src)) ? await createStill(src) : null;

    // Sinon, un autre fond a été choisi pendant ces calculs
    if (media.value?.src === src) {
      still.value = firstFrame;
      // L'image fixe qui remplace un GIF repasse ici une fois chargée
      loaded.value = !firstFrame;
    }
  } else {
    loaded.value = true;
  }
}

function handleError() {
  failed.value = true;
  message.error("Impossible d'afficher ce fond d'écran : retour au dégradé");
}

// Vidéo avec "Réduire les animations" : première image, sans lecture
function handleVideoMetadata(event: Event) {
  if (reducedMotion) {
    (event.target as HTMLVideoElement).currentTime = 0.1;
  }
}

// --- Photo Unsplash ou vidéo de la sélection, renouvelée selon le rythme choisi

function refreshVideo(current: VideosWallpaper) {
  if (isStale(current.video?.pickedAt, current.frequency)) {
    const video = pickVideo(current.video?.id);

    store.setWallpaper({
      ...current,
      video: { id: video.id, pickedAt: new Date().toISOString() },
    });
  }
}

// Sans clé, ou si Unsplash ne répond pas : la photo actuelle reste, sinon le dégradé par défaut
async function refreshPhoto(current: UnsplashWallpaper) {
  if (store.unsplashKey && isStale(current.photo?.fetchedAt, current.frequency)) {
    try {
      const photo = await fetchRandomPhoto(current, store.unsplashKey);

      // Fond inchangé pendant la requête
      if (store.wallpaper === current) {
        store.setWallpaper({ ...current, photo });
      }
    } catch {
      if (!current.photo) {
        message.error("Impossible de récupérer une photo Unsplash pour le moment");
      }
    }
  }
}

function refresh() {
  const current = wallpaper.value;

  if (current.source === "videos") {
    refreshVideo(current);
  }

  if (current.source === "unsplash") {
    refreshPhoto(current);
  }
}

// Clé qui change avec le thème, la collection ou le média choisi
const rotationKey = computed(() => {
  const current = wallpaper.value;
  let key: string | null = null;

  if (current.source === "unsplash") {
    key = `${current.topic}|${current.collection}|${current.photo?.id ?? ""}`;
  }

  if (current.source === "videos") {
    key = `videos|${current.video?.id ?? ""}`;
  }

  return key;
});

watch(
  () => (wallpaper.value.source === "file" ? wallpaper.value.addedAt : null),
  handleFileChange,
  {
    immediate: true,
  }
);

watch(() => media.value?.src, handleMediaChange);

watch(rotationKey, key => {
  if (key) {
    refresh();
  }
});

watch(() => store.unsplashKey, refresh);

onMounted(refresh);

onBeforeUnmount(() => {
  if (fileUrl.value) {
    URL.revokeObjectURL(fileUrl.value);
  }
});
</script>

<template>
  <div aria-hidden="true" class="wallpaper" :style="{ background: preset.gradient }">
    <animated-wallpaper v-if="motion" :light="user.settings.theme === 'light'" :motion="motion" />
    <template v-if="media && !failed">
      <img
        v-if="media.kind === 'image'"
        :key="media.src"
        :class="{ loaded }"
        :src="still ?? media.src"
        alt=""
        class="media"
        decoding="async"
        @error="handleError()"
        @load="handleImageLoaded($event)" />
      <video
        v-else
        :key="media.src"
        :autoplay="!reducedMotion"
        :class="{ loaded }"
        :src="media.src"
        class="media"
        disablepictureinpicture
        loop
        muted
        playsinline
        preload="auto"
        @error="handleError()"
        @loadeddata="handleVideoLoaded($event)"
        @loadedmetadata="handleVideoMetadata($event)" />
    </template>
  </div>
  <s-p v-if="credit" class="credit">
    Photo :
    <s-a :href="withReferral(credit.authorUrl ?? credit.photoUrl)" rel="noopener" target="_blank">
      {{ credit.author }}
    </s-a>
    sur
    <s-a :href="withReferral(credit.photoUrl)" rel="noopener" target="_blank">Unsplash</s-a>
  </s-p>
  <s-p v-else-if="videoCredit" class="credit">Vidéo : {{ videoCredit }}</s-p>
</template>

<style lang="scss" scoped>
.wallpaper {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  transition: background 0.5s ease;

  // Safari sur iPhone coupe un élément fixe au ras de ses barres et montre derrière elles la couleur de
  // la page : le fond d'écran s'y fond au lieu de s'arrêter net
  @supports (-webkit-touch-callout: none) {
    &::after {
      --fade: 5rem;

      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(
        v-bind(color),
        transparent var(--fade) calc(100% - var(--fade)),
        v-bind(color)
      );
    }
  }
}

.media {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.6s ease;

  &.loaded {
    opacity: 1;
  }
}

.credit {
  position: fixed;
  left: 1rem;
  bottom: 0.75rem;
  z-index: 1;
  font-size: 0.75rem;
  color: rgb(255 255 255 / 0.8);
  text-shadow: 0 1px 3px rgb(0 0 0 / 0.6);

  .n-a {
    color: inherit;
  }
}
</style>
