<script lang="ts" setup>
import { IconPlayerPlayFilled, IconRefresh, IconUpload } from "@tabler/icons-vue";
import type { UploadFileInfo } from "naive-ui";
import { computed, reactive, ref, watch } from "vue";
import AnimatedWallpaper from "@/components/widgets/AnimatedWallpaper.vue";
import SButton from "@/components/c/sButton.vue";
import SFlex from "@/components/c/sFlex.vue";
import SForm from "@/components/c/sForm.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import SInputGroup from "@/components/c/sInputGroup.vue";
import SModal from "@/components/c/sModal.vue";
import SRadioButton from "@/components/c/sRadioButton.vue";
import SRadioGroup from "@/components/c/sRadioGroup.vue";
import SSelect from "@/components/c/sSelect.vue";
import STabPane from "@/components/c/sTabPane.vue";
import STabs from "@/components/c/sTabs.vue";
import SText from "@/components/c/sText.vue";
import SA from "@/components/c/sA.vue";
import SP from "@/components/c/sP.vue";
import SCard from "@/components/c/sCard.vue";
import SRadio from "@/components/c/sRadio.vue";
import SUpload from "@/components/c/sUpload.vue";
import { checkUnsplashKey, fetchRandomPhoto, fetchTopics, withReferral } from "@/utils/unsplash";
import { saveWallpaperFile } from "@/utils/wallpaperFile";
import { DEFAULT_WALLPAPER, WALLPAPER_PRESETS } from "@/models/WallpaperPreset";
import {
  guessMediaKind,
  normalizeUnsplashKey,
  parseUnsplashCollection,
  pickVideo,
} from "@/utils/wallpaper";
import { ROTATION_FREQUENCIES } from "@/models/RotationFrequencyOption";
import { WALLPAPER_FILE_MAX_SIZE } from "@/utils/wallpaperFile";
import { WALLPAPER_VIDEOS } from "@/models/WallpaperVideo";
import { normalizeUrl } from "@/utils/url";
import { useLoader } from "@/composables/useLoader";
import { useAppMessage } from "@/composables/useAppMessage";
import { useUserStore } from "@/stores/user";
import { useWidgetsStore } from "@/stores/widgets";
import type {
  MediaKind,
  RotationFrequency,
  UnsplashTopic,
  UnsplashWallpaper,
  WallpaperSource,
} from "@/types/Wallpaper";

const show = defineModel<boolean>("show", { required: true });

const store = useWidgetsStore();
const user = useUserStore();
const message = useAppMessage();

const FREQUENCY_OPTIONS = ROTATION_FREQUENCIES.map(({ value, label }) => ({ value, label }));

const KIND_OPTIONS = [
  { value: "image", label: "Image" },
  { value: "video", label: "Vidéo" },
];

// Onglet ouvert pour chaque source de fond d'écran
const TAB_BY_SOURCE: Record<WallpaperSource, string> = {
  preset: "presets",
  unsplash: "rotation",
  videos: "rotation",
  url: "custom",
  file: "custom",
};

const wallpaper = computed(() => store.wallpaper);

const tab = ref("presets");

// Onglet "Photos et vidéos" : photos Unsplash ou vidéos de la sélection, mêmes options
const rotationKind = ref<"photos" | "videos">("photos");

// À l'ouverture, onglet et options du fond d'écran actuel
function handleOpen(visible: boolean) {
  const source = wallpaper.value.source;

  if (visible) {
    tab.value = TAB_BY_SOURCE[source];
  }

  if (visible && source === "videos") {
    rotationKind.value = "videos";
  }

  if (visible && source === "unsplash") {
    rotationKind.value = "photos";
  }
}

// --- Fonds maison

const PRESET_GROUPS = [
  { label: "Animés", presets: WALLPAPER_PRESETS.filter(preset => preset.motion) },
  { label: "Dégradés", presets: WALLPAPER_PRESETS.filter(preset => !preset.motion) },
];

function presetPreview(id: string) {
  const preset = WALLPAPER_PRESETS.find(item => item.id === id)!;
  const { dark, light } = preset.gradient;

  return user.settings.theme === "light" ? (light ?? dark) : dark;
}

const selectedPreset = computed(() =>
  wallpaper.value.source === "preset" ? wallpaper.value.preset : null
);

function choosePreset(id: string) {
  store.setWallpaper({ source: "preset", preset: id });
}

// --- Photos Unsplash

const unsplash = computed(() => (wallpaper.value.source === "unsplash" ? wallpaper.value : null));

const unsplashForm = reactive({
  selection: "topic" as "topic" | "collection",
  topic: "",
  collection: "",
  frequency: "day" as RotationFrequency,
});

const collectionError = ref("");
const fetching = useLoader();
const topics = ref<UnsplashTopic[]>([]);
const loadingTopics = useLoader();

const topicOptions = computed(() => [
  { value: "", label: "Toutes les photos" },
  ...topics.value.map(({ id, title }) => ({ value: id, label: title })),
]);

const topicValue = computed(() =>
  topics.value.some(topic => topic.id === unsplashForm.topic) ? unsplashForm.topic : ""
);

const photoCredit = computed(() => unsplash.value?.photo ?? null);

function readUnsplash(current: UnsplashWallpaper | null) {
  if (current) {
    unsplashForm.topic = current.topic;
    unsplashForm.frequency = current.frequency;
  }

  if (current?.collection) {
    unsplashForm.selection = "collection";
    unsplashForm.collection = current.collection;
  }
}

function useUnsplash() {
  store.setWallpaper({
    source: "unsplash",
    topic: unsplashForm.topic,
    collection: "",
    frequency: unsplashForm.frequency,
    photo: null,
  });
}

function updateUnsplash(
  patch: Partial<Pick<UnsplashWallpaper, "topic" | "collection" | "frequency">>
) {
  const current = unsplash.value;

  if (current) {
    const newSource = patch.topic !== undefined || patch.collection !== undefined;
    const photo = newSource ? null : current.photo;

    store.setWallpaper({ ...current, ...patch, photo });
  }
}

function updateTopic(topic: string) {
  unsplashForm.topic = topic;
  updateUnsplash({ topic });
}

function updatePhotoFrequency(frequency: RotationFrequency) {
  unsplashForm.frequency = frequency;
  updateUnsplash({ frequency });
}

function applyCollection() {
  const id = parseUnsplashCollection(unsplashForm.collection);

  if (id) {
    collectionError.value = "";
    unsplashForm.collection = id;
    updateUnsplash({ collection: id });
  } else {
    collectionError.value = "Adresse ou identifiant de collection invalide";
  }
}

function chooseSelection(value: "topic" | "collection") {
  unsplashForm.selection = value;

  if (value === "topic" && unsplash.value?.collection) {
    updateUnsplash({ collection: "" });
  }
}

async function nextPhoto() {
  const current = unsplash.value;

  if (current && store.unsplashKey) {
    try {
      const photo = await fetching.run(() => fetchRandomPhoto(current, store.unsplashKey));

      store.setWallpaper({ ...current, photo });
    } catch {
      message.error("Impossible de récupérer une photo Unsplash pour le moment");
    }
  }
}

// --- Clé d'accès Unsplash de l'utilisateur

const hasKey = computed(() => Boolean(store.unsplashKey));

const keyForm = reactive({
  key: store.unsplashKey,
});

const keyError = ref("");
const checkingKey = useLoader();

async function saveKey() {
  const key = normalizeUnsplashKey(keyForm.key);

  keyError.value = key ? "" : "Clé d'accès invalide";

  if (key) {
    const status = await checkingKey.run(() => checkUnsplashKey(key));

    if (status === "invalid") {
      keyError.value = "Clé refusée par Unsplash";
    } else {
      store.setUnsplashKey(key);
      keyForm.key = key;
      loadTopics();
    }

    if (status === "unavailable") {
      message.warning("Unsplash ne répond pas : clé enregistrée sans vérification");
    }
  }
}

function removeKey() {
  store.setUnsplashKey("");
  keyForm.key = "";
  keyError.value = "";
  topics.value = [];
  unsplashForm.selection = "topic";

  if (unsplash.value) {
    store.setWallpaper(DEFAULT_WALLPAPER);
  }
}

async function loadTopics() {
  try {
    topics.value = await loadingTopics.run(() => fetchTopics(store.unsplashKey));
  } catch {
    message.error("Impossible de récupérer les thèmes Unsplash pour le moment");
  }
}

function handlePhotosShown(visible: boolean) {
  if (visible && store.unsplashKey && !topics.value.length) {
    loadTopics();
  }
}

// --- Vidéos de la sélection

const videos = computed(() => (wallpaper.value.source === "videos" ? wallpaper.value : null));

const videoForm = reactive({
  frequency: "day" as RotationFrequency,
});

const currentVideo = computed(() => {
  const id = videos.value?.video?.id;

  return WALLPAPER_VIDEOS.find(video => video.id === id);
});

function chooseVideo(id: string) {
  store.setWallpaper({
    source: "videos",
    frequency: videoForm.frequency,
    video: { id, pickedAt: new Date().toISOString() },
  });
}

function useVideos() {
  chooseVideo(pickVideo().id);
}

function nextVideo() {
  chooseVideo(pickVideo(videos.value?.video?.id).id);
}

function updateVideoFrequency(frequency: RotationFrequency) {
  videoForm.frequency = frequency;

  if (videos.value) {
    store.setWallpaper({ ...videos.value, frequency });
  }
}

// --- Personnalisé : adresse ou fichier

const customForm = reactive({
  url: wallpaper.value.source === "url" ? wallpaper.value.url : "",
  kind: (wallpaper.value.source === "url" ? wallpaper.value.kind : "image") as MediaKind,
});

const urlError = ref("");
const saving = useLoader();

const fileName = computed(() => (wallpaper.value.source === "file" ? wallpaper.value.name : ""));

function updateUrl(url: string) {
  customForm.url = url;
  urlError.value = "";

  if (url.trim()) {
    customForm.kind = guessMediaKind(url);
  }
}

function applyUrl() {
  const url = normalizeUrl(customForm.url);

  if (url) {
    store.setWallpaper({ source: "url", kind: customForm.kind, url });
  } else {
    urlError.value = "Adresse invalide (http ou https uniquement)";
  }
}

function fileKind(file: File): MediaKind | null {
  let kind: MediaKind | null = null;

  if (file.type.startsWith("image/")) {
    kind = "image";
  }

  if (file.type.startsWith("video/")) {
    kind = "video";
  }

  return kind;
}

async function saveFile(file: File, kind: MediaKind) {
  const addedAt = new Date().toISOString();

  try {
    await saving.run(() => saveWallpaperFile(file, addedAt, store.ownerId));

    store.setWallpaper({ source: "file", kind, name: file.name, addedAt });
  } catch {
    message.error("Impossible d'enregistrer ce fichier dans le navigateur");
  }
}

/** Le fichier reste dans le navigateur : `false` pour que n-upload ne l'envoie nulle part */
function handleFileChosen({ file: { file } }: { file: UploadFileInfo }) {
  const kind = file ? fileKind(file) : null;

  if (file && !kind) {
    message.error("Choisissez une image ou une vidéo");
  }

  if (file && kind && file.size > WALLPAPER_FILE_MAX_SIZE) {
    message.error("Fichier trop lourd (100 Mo au maximum)");
  }

  if (file && kind && file.size <= WALLPAPER_FILE_MAX_SIZE) {
    saveFile(file, kind);
  }

  return false;
}

watch(show, handleOpen);

watch(
  () => show.value && tab.value === "rotation" && rotationKind.value === "photos",
  handlePhotosShown,
  { immediate: true }
);

watch(unsplash, readUnsplash, { immediate: true });

watch(
  videos,
  current => {
    if (current) {
      videoForm.frequency = current.frequency;
    }
  },
  { immediate: true }
);
</script>

<template>
  <s-modal v-model:show="show" class="wallpaper-modal" preset="card" title="Fond d'écran">
    <s-tabs v-model:value="tab" animated class="tabs" type="segment">
      <s-tab-pane name="presets" tab="Fonds maison">
        <section v-for="group in PRESET_GROUPS" :key="group.label" class="preset-group">
          <s-text class="group-title" depth="3" strong tag="h3">{{ group.label }}</s-text>
          <s-radio-group
            :value="selectedPreset"
            class="previews"
            @update:value="choosePreset($event)">
            <s-card
              v-for="preset in group.presets"
              :key="preset.id"
              content-style="padding: 0.625rem"
              embedded
              hoverable
              @click="choosePreset(preset.id)">
              <template #cover>
                <div :style="{ background: presetPreview(preset.id) }" class="preview">
                  <animated-wallpaper
                    v-if="preset.motion"
                    :light="user.settings.theme === 'light'"
                    :motion="preset.motion" />
                </div>
              </template>
              <s-radio :value="preset.id">{{ preset.label }}</s-radio>
            </s-card>
          </s-radio-group>
        </section>
      </s-tab-pane>
      <s-tab-pane name="rotation" tab="Photos et vidéos">
        <s-radio-group v-model:value="rotationKind" class="kind">
          <s-radio-button value="photos">Photos Unsplash</s-radio-button>
          <s-radio-button value="videos">Vidéos</s-radio-button>
        </s-radio-group>
        <template v-if="rotationKind === 'photos'">
          <s-form :model="unsplashForm" label-placement="top">
            <s-form-item v-if="hasKey" label="Photos">
              <s-radio-group
                :value="unsplashForm.selection"
                @update:value="chooseSelection($event)">
                <s-radio-button value="topic">D'un thème Unsplash</s-radio-button>
                <s-radio-button value="collection">D'une collection</s-radio-button>
              </s-radio-group>
            </s-form-item>
            <s-form-item v-if="hasKey && unsplashForm.selection === 'topic'" label="Thème">
              <s-select
                :loading="loadingTopics.loading"
                :options="topicOptions"
                :value="topicValue"
                @update:value="updateTopic($event)" />
            </s-form-item>
            <s-form-item
              v-if="hasKey && unsplashForm.selection === 'collection'"
              :feedback="collectionError"
              :validation-status="collectionError ? 'error' : undefined"
              label="Collection">
              <s-input-group>
                <s-input
                  v-model:value="unsplashForm.collection"
                  placeholder="https://unsplash.com/collections/…"
                  @keydown.enter.prevent="applyCollection()" />
                <s-button
                  :disabled="!unsplash || !unsplashForm.collection.trim()"
                  type="primary"
                  @click="applyCollection()">
                  Appliquer
                </s-button>
              </s-input-group>
            </s-form-item>
            <s-form-item v-if="hasKey" label="Nouvelle photo">
              <s-select
                :options="FREQUENCY_OPTIONS"
                :value="unsplashForm.frequency"
                @update:value="updatePhotoFrequency($event)" />
            </s-form-item>
            <s-form-item
              :feedback="keyError"
              :validation-status="keyError ? 'error' : undefined"
              label="Clé d'accès Unsplash">
              <s-input-group>
                <s-input
                  v-model:value="keyForm.key"
                  :disabled="hasKey"
                  placeholder="Access Key de votre application Unsplash"
                  show-password-on="click"
                  type="password"
                  @keydown.enter.prevent="saveKey()" />
                <s-button v-if="hasKey" secondary @click="removeKey()">Retirer</s-button>
                <s-button
                  v-else
                  :disabled="!keyForm.key.trim()"
                  :loading="checkingKey.loading"
                  type="primary"
                  @click="saveKey()">
                  Enregistrer
                </s-button>
              </s-input-group>
            </s-form-item>
          </s-form>
          <s-p class="key-help" depth="3">
            Les photos Unsplash demandent votre clé d'accès, gratuite sur
            <s-a href="https://unsplash.com/developers" rel="noopener" target="_blank">
              unsplash.com/developers
            </s-a>
            ("Access Key", jamais la "Secret Key"). Elle est enregistrée avec votre Buroh. Vous
            choisissez ensuite un thème d'Unsplash ou l'une de ses collections.
          </s-p>
          <s-flex justify="space-between">
            <s-text v-if="photoCredit" depth="3">
              Photo :
              <s-a
                :href="withReferral(photoCredit.authorUrl ?? photoCredit.photoUrl)"
                rel="noopener"
                target="_blank">
                {{ photoCredit.author }}
              </s-a>
            </s-text>
            <span v-else />
            <s-button v-if="!unsplash" :disabled="!hasKey" type="primary" @click="useUnsplash()">
              Utiliser Unsplash
            </s-button>
            <s-button
              v-else
              :disabled="!hasKey"
              :loading="fetching.loading"
              secondary
              @click="nextPhoto()">
              <template #icon>
                <icon-refresh />
              </template>
              Autre photo
            </s-button>
          </s-flex>
        </template>
        <template v-else>
          <s-radio-group
            :value="currentVideo?.id"
            class="previews"
            @update:value="chooseVideo($event)">
            <s-card
              v-for="video in WALLPAPER_VIDEOS"
              :key="video.id"
              content-style="padding: 0.625rem"
              embedded
              hoverable
              @click="chooseVideo(video.id)">
              <template #cover>
                <div class="preview">
                  <video :src="`${video.src}#t=8`" muted playsinline preload="metadata" />
                  <icon-player-play-filled class="play" />
                </div>
              </template>
              <s-radio :value="video.id">{{ video.label }}</s-radio>
            </s-card>
          </s-radio-group>
          <s-form :model="videoForm" class="rotation-form" label-placement="top">
            <s-form-item label="Nouvelle vidéo">
              <s-select
                :options="FREQUENCY_OPTIONS"
                :value="videoForm.frequency"
                @update:value="updateVideoFrequency($event)" />
            </s-form-item>
          </s-form>
          <s-flex justify="space-between">
            <s-text v-if="currentVideo" depth="3">Vidéo : {{ currentVideo.credit }}</s-text>
            <span v-else />
            <s-button v-if="!videos" type="primary" @click="useVideos()">
              Utiliser les vidéos
            </s-button>
            <s-button v-else :disabled="WALLPAPER_VIDEOS.length < 2" secondary @click="nextVideo()">
              <template #icon>
                <icon-refresh />
              </template>
              Autre vidéo
            </s-button>
          </s-flex>
        </template>
      </s-tab-pane>
      <s-tab-pane name="custom" tab="Personnalisé">
        <s-form :model="customForm" label-placement="top" @submit="applyUrl()">
          <s-form-item
            :feedback="urlError"
            :validation-status="urlError ? 'error' : undefined"
            label="Image ou vidéo depuis une adresse">
            <s-input-group>
              <s-input
                :value="customForm.url"
                placeholder="https://exemple.fr/fond.jpg"
                @update:value="updateUrl($event)" />
              <s-select
                v-model:value="customForm.kind"
                :options="KIND_OPTIONS"
                class="kind-select" />
              <s-button :disabled="!customForm.url.trim()" type="primary" @click="applyUrl()">
                Appliquer
              </s-button>
            </s-input-group>
          </s-form-item>
          <s-form-item label="Depuis votre ordinateur">
            <s-flex vertical>
              <s-upload
                :show-file-list="false"
                accept="image/*,video/*"
                @before-upload="handleFileChosen($event)">
                <s-button :loading="saving.loading" secondary>
                  <template #icon>
                    <icon-upload />
                  </template>
                  Choisir une image ou une vidéo
                </s-button>
              </s-upload>
              <s-text v-if="fileName" depth="3">{{ fileName }}</s-text>
            </s-flex>
          </s-form-item>
        </s-form>
        <s-text depth="3">
          Un fichier de l'ordinateur reste dans ce navigateur (100 Mo au maximum) : sur un autre
          appareil, Buroh affiche le fond par défaut et vous invite à choisir le fichier à nouveau.
          Les vidéos sont lues en boucle, sans son.
        </s-text>
      </s-tab-pane>
    </s-tabs>
  </s-modal>
</template>

<style lang="scss" scoped>
// Vignettes : au moins deux par ligne sur mobile, jusqu'à quatre. Colonnes calculées en CSS et non
// par s-grid, qui mesure sa largeur après coup : l'animation des onglets prenait alors la hauteur
// d'une grille à deux colonnes et la fenêtre grandissait le temps de la transition
.previews {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(max(7.5rem, (100% - 3rem) / 4), 1fr));
  gap: 1rem;
}

.preview {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 10;
  background: rgb(0 0 0);

  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .play {
    position: relative;
    color: white;
    filter: drop-shadow(0 1px 3px rgb(0 0 0 / 0.6));
  }
}

// Intitulés sur deux lignes plutôt que superposés quand la fenêtre est étroite, sans couper de mot
// ni rogner de lettre
.tabs :deep(.n-tabs-rail .n-tabs-tab-wrapper .n-tabs-tab) {
  overflow: visible;
  padding-inline: 0.25rem;
  white-space: normal;
  word-break: normal;
  text-align: center;
  line-height: 1.25;
}

.preset-group + .preset-group {
  margin-top: 1rem;
}

.group-title {
  display: block;
  margin: 0 0 0.5rem;
  font-size: 0.8rem;
}

.key-help {
  margin: 0 0 1rem;
}

.kind {
  margin-bottom: 1rem;
}

.rotation-form {
  margin-top: 1rem;
}

.kind-select {
  flex: none;
  width: 7.5rem;
}
</style>

<style lang="scss">
.wallpaper-modal {
  width: min(47.5rem, calc(100vw - 1.75rem));
}
</style>
