import "vue-router";

/**
 * - `home` : plein écran, menu d'apps en bas, sans bouton de retour ;
 * - `page` : contenu qui défile sous l'en-tête ;
 * - `split` : colonne aux couleurs de Starbreakers à gauche (en haut sur téléphone), contenu à côté ;
 * - `brand` : plein écran aux couleurs de Starbreakers, sans menu d'apps.
 */
export type LayoutType = "home" | "page" | "split" | "brand";

declare module "vue-router" {
  interface RouteMeta {
    /** "page" si absent */
    layout?: LayoutType;
    requiresAuth?: boolean;
  }
}
