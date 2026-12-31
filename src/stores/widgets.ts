import { defineStore } from "pinia";
import { ref } from "vue";
import _ from "lodash";
import { isUnreachable } from "@/utils/loadTimeout";
import { supabase } from "@/utils/supabaseClient";
import { useAppMessage } from "@/composables/useAppMessage";
import { createId } from "@/utils/id";
import { defaultWidgets, normalizeDocument, toDocument } from "@/utils/widgetDocument";
import { findFreeSpot, fits, widgetRect } from "@/utils/widgetGrid";
import { WIDGET_DEFINITIONS } from "@/models/WidgetDefinition";
import { WIDGET_SIZES } from "@/models/WidgetSize";
import { DEFAULT_WALLPAPER } from "@/models/WallpaperPreset";
import { normalizeUnsplashKey, normalizeWallpaper } from "@/utils/wallpaper";
import { deleteWallpaperFile } from "@/utils/wallpaperFile";
import type { FitState } from "@/composables/useFitContent";
import type { Wallpaper } from "@/types/Wallpaper";
import type {
  GridPosition,
  Widget,
  WidgetSettingsMap,
  WidgetSize,
  WidgetType,
} from "@/types/Widget";

const STORAGE_KEY = "widgets";

// Modification pas encore enregistrée sur le compte, gardée dans le navigateur : si la page est
// fermée ou rechargée avant l'envoi, elle est envoyée au chargement suivant
const UNSAVED_KEY = "widgets-unsaved";

// Compte dont vient la copie locale, absent pour un visiteur
const OWNER_KEY = "widgets-owner";

// Délai avant d'enregistrer sur le compte : un déplacement ou une saisie n'envoie qu'une requête
const REMOTE_SAVE_DELAY = 800;

// En dessous de cette échelle, le texte d'un widget qu'on modifie devient trop petit : taille du dessus
const GROW_BELOW_SCALE = 0.85;

function readLocal(): { widgets: Widget[] | null; wallpaper: Wallpaper; unsplashKey: string } {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    const raw = value ? JSON.parse(value) : null;

    return {
      widgets: normalizeDocument(raw),
      wallpaper: normalizeWallpaper(raw?.wallpaper),
      unsplashKey: normalizeUnsplashKey(raw?.unsplashKey),
    };
  } catch {
    return { widgets: null, wallpaper: DEFAULT_WALLPAPER, unsplashKey: "" };
  }
}

function writeLocal(widgets: Widget[], wallpaper: Wallpaper, unsplashKey: string) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toDocument(widgets, wallpaper, unsplashKey)));
  } catch {
    // Pas de persistance locale possible : les widgets restent valables pour la session
  }
}

function readOwner() {
  try {
    return localStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
}

function writeOwner(ownerId: string | null) {
  try {
    if (ownerId) {
      localStorage.setItem(OWNER_KEY, ownerId);
    } else {
      localStorage.removeItem(OWNER_KEY);
    }
  } catch {
    // Pas de persistance locale possible : il n'y a pas non plus de copie locale à rattacher
  }
}

interface UnsavedEdit {
  userId: string;
  at: number;
}

function readUnsaved(): UnsavedEdit | null {
  try {
    return JSON.parse(localStorage.getItem(UNSAVED_KEY) ?? "null");
  } catch {
    return null;
  }
}

function writeUnsaved(edit: UnsavedEdit | null) {
  try {
    if (edit) {
      localStorage.setItem(UNSAVED_KEY, JSON.stringify(edit));
    } else {
      localStorage.removeItem(UNSAVED_KEY);
    }
  } catch {
    // Pas de persistance locale possible : la modification est seulement envoyée au compte
  }
}

// Le compte a pu être modifié depuis un autre appareil entre-temps : la plus récente l'emporte
function hasUnsavedEdit(userId: string, remoteUpdatedAt: string) {
  const edit = readUnsaved();

  return edit?.userId === userId && edit.at > Date.parse(remoteUpdatedAt);
}

// Widgets de Buroh. Comme le thème (stores/settings.ts) : la copie du compte l'emporte à
// la connexion, la copie locale sert aux visiteurs et au premier affichage.
export const useWidgetsStore = defineStore("widgets", () => {
  const message = useAppMessage();

  const local = readLocal();
  const widgets = ref<Widget[]>(local.widgets ?? defaultWidgets());
  const wallpaper = ref<Wallpaper>(local.wallpaper);
  const unsplashKey = ref(local.unsplashKey);

  // Compte à qui appartient le Buroh affiché, null pour celui d'un visiteur
  const ownerId = ref(readOwner());

  // Compte sur lequel enregistrer, connu une fois ses widgets chargés (null pour un visiteur, ou si
  // la colonne user_settings.widgets n'existe pas encore : front déployé avant la migration)
  let accountId: string | null = null;

  // Modification pas encore envoyée : un rechargement du compte ne doit pas l'écraser
  let savePending = false;

  // --- Enregistrement sur le compte

  async function saveRemote() {
    savePending = false;

    if (accountId) {
      const { error } = await supabase
        .from("user_settings")
        .update({ widgets: toDocument(widgets.value, wallpaper.value, unsplashKey.value) })
        .eq("user_id", accountId);

      if (error) {
        message.error("Impossible d'enregistrer vos widgets sur votre compte");
      } else if (!savePending) {
        writeUnsaved(null);
      }
    }
  }

  // Une série de modifications rapprochées (glisser-déposer, saisie) n'envoie qu'une requête
  const saveRemoteLater = _.debounce(saveRemote, REMOTE_SAVE_DELAY);

  function scheduleRemoteSave() {
    if (accountId) {
      savePending = true;
      writeUnsaved({ userId: accountId, at: Date.now() });
      saveRemoteLater();
    }
  }

  // À appeler avant la déconnexion, qui empêche ensuite d'enregistrer sur le compte
  async function savePendingChanges() {
    if (savePending) {
      saveRemoteLater.cancel();
      await saveRemote();
    }
  }

  function persist() {
    writeLocal(widgets.value, wallpaper.value, unsplashKey.value);
    scheduleRemoteSave();
  }

  function setOwner(userId: string | null) {
    ownerId.value = userId;
    writeOwner(userId);
  }

  // Le Buroh d'un membre ne doit ni rester affiché après lui, ni devenir celui du compte suivant
  function restoreDefaults() {
    setOwner(null);
    writeUnsaved(null);
    widgets.value = defaultWidgets();
    wallpaper.value = DEFAULT_WALLPAPER;
    unsplashKey.value = "";
    writeLocal(widgets.value, wallpaper.value, unsplashKey.value);
  }

  /** Renvoie false si la base ne répond pas */
  async function load(userId: string, signal: AbortSignal) {
    if (ownerId.value && ownerId.value !== userId) {
      restoreDefaults();
    }

    // Rechargement du même compte : une modification faite pendant la requête doit rester à envoyer
    if (accountId !== userId) {
      accountId = null;
    }

    const { data, error, status } = await supabase
      .from("user_settings")
      .select("widgets, updated_at")
      .eq("user_id", userId)
      .abortSignal(signal)
      .maybeSingle();

    // En cas d'erreur, on garde simplement les widgets locaux, sans enregistrer sur le compte
    if (!error && data) {
      accountId = userId;
      setOwner(userId);

      const remote = normalizeDocument(data.widgets);

      if (!remote || savePending || hasUnsavedEdit(userId, data.updated_at)) {
        // Premier passage du membre, ou modification en attente : le Buroh affiché devient celui du
        // compte
        scheduleRemoteSave();
      } else {
        widgets.value = remote;
        wallpaper.value = normalizeWallpaper(data.widgets?.wallpaper);
        unsplashKey.value = normalizeUnsplashKey(data.widgets?.unsplashKey);
        writeLocal(remote, wallpaper.value, unsplashKey.value);
        writeUnsaved(null);
      }
    }

    return !isUnreachable(status);
  }

  // Appelé aussi à l'arrivée d'un visiteur, dont le Buroh est gardé
  function unload() {
    saveRemoteLater.cancel();
    savePending = false;
    accountId = null;

    if (ownerId.value) {
      restoreDefaults();
    }
  }

  // Compte supprimé : son fond d'écran n'a plus de raison de rester dans le navigateur
  async function deleteLocalFile() {
    if (wallpaper.value.source === "file") {
      await deleteWallpaperFile(wallpaper.value.addedAt, wallpaper.value.name, ownerId.value);
    }
  }

  // --- Fond d'écran

  // Un fichier de l'ordinateur remplacé est supprimé du navigateur
  function setWallpaper(next: Wallpaper) {
    if (next.source !== "file") {
      deleteLocalFile();
    }

    wallpaper.value = next;
    persist();
  }

  function setUnsplashKey(key: string) {
    unsplashKey.value = normalizeUnsplashKey(key);
    persist();
  }

  // --- Widgets

  function find(id: string) {
    return widgets.value.find(widget => widget.id === id);
  }

  function others(id?: string) {
    return widgets.value.filter(widget => widget.id !== id).map(widgetRect);
  }

  function add(type: WidgetType, size?: WidgetSize) {
    const definition = WIDGET_DEFINITIONS[type];
    const allowed = size !== undefined && definition.sizes.includes(size);
    const widgetSize = allowed ? size : definition.defaultSize;

    const widget = {
      id: createId(),
      type,
      size: widgetSize,
      ...findFreeSpot(widgetSize, others()),
      settings: definition.defaultSettings(),
    } as Widget;

    widgets.value.push(widget);
    persist();

    return widget;
  }

  function remove(id: string) {
    widgets.value = widgets.value.filter(widget => widget.id !== id);
    persist();
  }

  // Nouvelle taille : même place si elle tient, sinon la première place libre
  function resize(id: string, size: WidgetSize) {
    const widget = find(id);

    if (widget && widget.size !== size) {
      const rect = { x: widget.x, y: widget.y, ...WIDGET_SIZES[size] };
      const samePlace = fits(rect, others(id));
      const position = samePlace ? { x: widget.x, y: widget.y } : findFreeSpot(size, others(id));

      widget.size = size;
      widget.x = position.x;
      widget.y = position.y;
      persist();
    }
  }

  function updateSettings<T extends WidgetType>(id: string, settings: WidgetSettingsMap[T]) {
    const widget = find(id);

    if (widget) {
      widget.settings = settings;
      growingId.value = id;
      persist();
    }
  }

  // Widget dont on modifie le contenu : s'il ne tient plus qu'en réduisant trop son texte, il passe
  // à la taille du dessus (s'il en a une). Seulement pendant ses réglages, pour qu'une fenêtre plus
  // étroite ne change jamais la disposition enregistrée : le contenu est alors juste réduit.
  const growingId = ref<string | null>(null);

  function growIfCramped(id: string, { scale, overflowing }: FitState) {
    const cramped = scale < GROW_BELOW_SCALE || overflowing;
    const widget = growingId.value === id && cramped ? find(id) : undefined;

    if (widget) {
      const sizes = WIDGET_DEFINITIONS[widget.type].sizes;
      const next = sizes[sizes.indexOf(widget.size) + 1];

      if (next) {
        resize(id, next);
      }
    }
  }

  function stopGrowing() {
    growingId.value = null;
  }

  // Positions après un glisser-déposer, sur la grille de l'ordinateur ou sur celle du mobile (qui ne
  // change pas la disposition de l'ordinateur)
  function move(positions: GridPosition[], grid: "desktop" | "mobile") {
    let changed = false;

    for (const { id, x, y } of positions) {
      const widget = find(id);

      if (widget && grid === "mobile" && (widget.mobile?.x !== x || widget.mobile?.y !== y)) {
        widget.mobile = { x, y };
        changed = true;
      }

      if (widget && grid === "desktop" && (widget.x !== x || widget.y !== y)) {
        widget.x = x;
        widget.y = y;
        changed = true;
      }
    }

    if (changed) {
      persist();
    }
  }

  function reset() {
    widgets.value = defaultWidgets();
    persist();
  }

  return {
    widgets,
    ownerId,
    wallpaper,
    setWallpaper,
    unsplashKey,
    setUnsplashKey,
    load,
    savePendingChanges,
    unload,
    deleteLocalFile,
    add,
    remove,
    resize,
    updateSettings,
    growIfCramped,
    stopGrowing,
    move,
    reset,
  };
});
