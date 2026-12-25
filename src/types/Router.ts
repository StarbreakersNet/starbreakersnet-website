import "vue-router";

/**
 * - `home` : plein écran, menu d'apps en bas, sans bouton de retour ;
 * - `page` : contenu qui défile sous l'en-tête ;
 * - `brand` : plein écran aux couleurs de Starbreakers, sans menu d'apps.
 */
export type LayoutType = "home" | "page" | "brand";

declare module "vue-router" {
  interface RouteMeta {
    /** "page" si absent */
    layout?: LayoutType;
    requiresAuth?: boolean;
  }
}
