import type { Permission } from "@/types/Permission";
import "vue-router";

/**
 * - `home` : plein écran, menu d'apps en bas, sans bouton de retour ;
 * - `page` : contenu qui défile sous l'en-tête ;
 * - `wallpaper` : comme `page`, sur un fond d'écran choisi par le visiteur ;
 * - `wide` : pleine largeur, chaque section gère ses marges ;
 * - `split` : colonne aux couleurs de Starbreakers à gauche (en haut sur téléphone), contenu à côté ;
 * - `admin` : back office, sans l'en-tête du site et avec son propre thème ;
 * - `brand` : plein écran aux couleurs de Starbreakers, sans menu d'apps.
 */
export type LayoutType = "home" | "page" | "wallpaper" | "wide" | "split" | "brand" | "admin";

declare module "vue-router" {
  interface RouteMeta {
    /** "page" si absent */
    layout?: LayoutType;
    requiresAuth?: boolean;
    /** Droit du back office demandé par la page, introuvable sans lui */
    permission?: Permission;
    /** Module du back office auquel la page appartient : le nom de la route de son écran principal */
    module?: string;
  }
}
