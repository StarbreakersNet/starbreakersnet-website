import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { useCatalogStore } from "@/stores/catalog";
import type { AdminApp } from "@/types/AdminApp";
import type { AppDraft } from "@/types/AppDraft";
import { toDraftApp } from "@/utils/appDraft";
import { type AppRow, toAdminApp } from "@/utils/appRow";
import { moveItem } from "@/utils/moveItem";
import { supabase } from "@/utils/supabaseClient";

// Apps du menu vues par le back office, masquées comprises
export const useAdminAppsStore = defineStore("adminApps", () => {
  const message = useAppMessage();
  const catalog = useCatalogStore();

  const apps = ref<AdminApp[]>([]);
  const failed = ref(false);

  async function load() {
    const { data, error } = await supabase
      .from("apps")
      .select("*")
      .order("position")
      .overrideTypes<AppRow[]>();

    failed.value = !!error;
    if (data) {
      apps.value = data.map(toAdminApp);
    }
  }

  async function move(index: number, step: -1 | 1) {
    const previous = apps.value;

    apps.value = moveItem(previous, index, step);
    const { error } = await supabase.rpc("reorder_apps", {
      app_ids: apps.value.map(app => app.id),
    });

    if (error) {
      apps.value = previous;
      message.error("Impossible de changer l'ordre des apps");
    } else {
      await catalog.loadApps();
    }
  }

  // single() : sans le droit, la base ne modifie aucune ligne et ne renvoie pas d'erreur
  async function setPublished(app: AdminApp, published: boolean) {
    const { error } = await supabase
      .from("apps")
      .update({ published })
      .eq("id", app.id)
      .select("id")
      .single();

    if (error) {
      message.error("Impossible de modifier l'app");
    } else {
      app.published = published;
      await catalog.loadApps();
    }
  }

  async function remove(app: AdminApp) {
    const { error } = await supabase.from("apps").delete().eq("id", app.id).select("id").single();

    if (error) {
      message.error("Impossible de supprimer l'app");
    } else {
      apps.value = apps.value.filter(({ id }) => id !== app.id);
      message.success("App supprimée");
      await catalog.loadApps();
    }
  }

  function writeRow(values: object, app?: AdminApp) {
    const table = supabase.from("apps");
    const query = app
      ? table.update(values).eq("id", app.id)
      : table.insert({ ...values, position: apps.value.length + 1 });

    return query.select().single<AppRow>();
  }

  /** Enregistre une app, nouvelle si `app` est absent, et la renvoie si tout s'est bien passé */
  async function save(draft: AppDraft, app?: AdminApp): Promise<AdminApp | null> {
    const content = toDraftApp(draft, app);
    const { data, error } = await writeRow(
      {
        published: draft.published,
        name: content.name,
        description: content.description,
        action_label: content.actionLabel,
        route_name: content.routeName,
        external_link: content.externalLink,
        color: content.color,
        highlight: content.highlight,
        icon: content.icon,
      },
      app
    );

    if (error) {
      message.error("Impossible d'enregistrer l'app");
      return null;
    }

    message.success("App enregistrée");
    await Promise.all([load(), catalog.loadApps()]);
    return toAdminApp(data);
  }

  return {
    apps,
    failed,
    load,
    move,
    setPublished,
    remove,
    save,
  };
});
