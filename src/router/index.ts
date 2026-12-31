import {
  createRouter,
  createWebHistory,
  type RouteLocationNormalized,
  type RouteLocationRaw,
} from "vue-router";
import { useAppMessage } from "@/composables/useAppMessage";
import HomeView from "@/views/HomeView.vue";
import ViewerDiscord from "@/components/ViewerDiscord.vue";
import ViewerYoutube from "@/components/ViewerYoutube.vue";
import AccountView from "@/views/AccountView.vue";
import { useAuthStore } from "@/stores/auth";
import { useCatalogStore } from "@/stores/catalog";
import { useSiteSettingsStore } from "@/stores/siteSettings";
import { useUserStore } from "@/stores/user";
import "@/types/Router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { layout: "home" },
    },
    {
      // Buroh, page d'accueil à widgets
      path: "/buroh",
      name: "buroh",
      component: () => import("@/views/BurohView.vue"),
      meta: { layout: "wallpaper" },
    },
    {
      path: "/discord",
      name: "discord",
      component: ViewerDiscord,
    },
    {
      path: "/youtube",
      name: "youtube",
      component: ViewerYoutube,
    },
    {
      path: "/evenements",
      name: "events",
      component: () => import("@/views/EventsView.vue"),
    },
    {
      path: "/evenements/:eventId",
      name: "event",
      component: () => import("@/views/EventView.vue"),
      props: true,
    },
    {
      path: "/tournois",
      name: "tournaments",
      component: () => import("@/views/TournamentsView.vue"),
    },
    {
      // Avec ?media=<id>, un média en grand
      path: "/galerie",
      name: "gallery",
      component: () => import("@/views/GalleryView.vue"),
    },
    {
      path: "/galerie/mes-envois",
      name: "my-gallery",
      component: () => import("@/views/MyGalleryView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/mentions-legales",
      name: "legal",
      component: () => import("@/views/LegalView.vue"),
    },
    {
      path: "/charte",
      name: "charter",
      component: () => import("@/views/CharterView.vue"),
      meta: { layout: "wide" },
    },
    {
      path: "/account",
      name: "account",
      component: AccountView,
      meta: { layout: "split", requiresAuth: true },
    },
    {
      path: "/admin",
      component: () => import("@/views/admin/AdminView.vue"),
      meta: { layout: "admin", requiresAuth: true },
      children: [
        {
          path: "",
          name: "admin-dashboard",
          component: () => import("@/views/admin/AdminDashboardView.vue"),
          meta: { module: "admin-dashboard" },
        },
        {
          path: "carrousel",
          name: "admin-slides",
          component: () => import("@/views/admin/AdminSlidesView.vue"),
          meta: { module: "admin-slides", permission: "slides" },
        },
        {
          path: "carrousel/nouvelle",
          name: "admin-slide-new",
          component: () => import("@/views/admin/AdminSlideView.vue"),
          meta: { module: "admin-slides", permission: "slides" },
        },
        {
          path: "carrousel/:slideId",
          name: "admin-slide",
          component: () => import("@/views/admin/AdminSlideView.vue"),
          props: true,
          meta: { module: "admin-slides", permission: "slides" },
        },
        {
          path: "apps",
          name: "admin-apps",
          component: () => import("@/views/admin/AdminAppsView.vue"),
          meta: { module: "admin-apps", permission: "apps" },
        },
        {
          path: "apps/nouvelle",
          name: "admin-app-new",
          component: () => import("@/views/admin/AdminAppView.vue"),
          meta: { module: "admin-apps", permission: "apps" },
        },
        {
          path: "apps/:appId",
          name: "admin-app",
          component: () => import("@/views/admin/AdminAppView.vue"),
          props: true,
          meta: { module: "admin-apps", permission: "apps" },
        },
        {
          path: "annonces",
          name: "admin-announcements",
          component: () => import("@/views/admin/AdminAnnouncementsView.vue"),
          meta: { module: "admin-announcements", permission: "announcements" },
        },
        {
          path: "annonces/nouvelle",
          name: "admin-announcement-new",
          component: () => import("@/views/admin/AdminAnnouncementView.vue"),
          meta: { module: "admin-announcements", permission: "announcements" },
        },
        {
          path: "annonces/:announcementId",
          name: "admin-announcement",
          component: () => import("@/views/admin/AdminAnnouncementView.vue"),
          props: true,
          meta: { module: "admin-announcements", permission: "announcements" },
        },
        {
          path: "evenements",
          name: "admin-events",
          component: () => import("@/views/admin/AdminEventsView.vue"),
          meta: { module: "admin-events", permission: "events" },
        },
        {
          // Avec ?copie=<id>, le même événement une autre semaine
          path: "evenements/nouveau",
          name: "admin-event-new",
          component: () => import("@/views/admin/AdminEventView.vue"),
          props: ({ query }) => ({ copiedId: query.copie }),
          meta: { module: "admin-events", permission: "events" },
        },
        {
          path: "evenements/:eventId",
          name: "admin-event",
          component: () => import("@/views/admin/AdminEventView.vue"),
          props: true,
          meta: { module: "admin-events", permission: "events" },
        },
        {
          path: "evenements/:eventId/tournoi",
          name: "admin-tournament",
          component: () => import("@/views/admin/AdminTournamentView.vue"),
          props: true,
          meta: { module: "admin-events", permission: "events" },
        },
        {
          path: "galerie",
          name: "admin-gallery",
          component: () => import("@/views/admin/AdminGalleryView.vue"),
          meta: { module: "admin-gallery", permission: "gallery" },
        },
        {
          path: "galerie/:itemId",
          name: "admin-gallery-item",
          component: () => import("@/views/admin/AdminGalleryItemView.vue"),
          props: true,
          meta: { module: "admin-gallery", permission: "gallery" },
        },
        {
          path: "membres",
          name: "admin-members",
          component: () => import("@/views/admin/AdminMembersView.vue"),
          meta: { module: "admin-members", permission: "members.read" },
        },
        {
          path: "membres/:memberId",
          name: "admin-member",
          component: () => import("@/views/admin/AdminMemberView.vue"),
          props: true,
          meta: { module: "admin-members", permission: "members.read" },
        },
        {
          path: "profils",
          name: "admin-roles",
          component: () => import("@/views/admin/AdminRolesView.vue"),
          meta: { module: "admin-roles", permission: "roles" },
        },
        {
          path: "profils/nouveau",
          name: "admin-role-new",
          component: () => import("@/views/admin/AdminRoleView.vue"),
          meta: { module: "admin-roles", permission: "roles" },
        },
        {
          path: "profils/:roleId",
          name: "admin-role",
          component: () => import("@/views/admin/AdminRoleView.vue"),
          props: true,
          meta: { module: "admin-roles", permission: "roles" },
        },
        {
          path: "journal",
          name: "admin-log",
          component: () => import("@/views/admin/AdminLogView.vue"),
          meta: { module: "admin-log", permission: "log" },
        },
        {
          path: "reglages",
          name: "admin-settings",
          component: () => import("@/views/admin/AdminSettingsView.vue"),
          meta: { module: "admin-settings", permission: "settings" },
        },
      ],
    },
    {
      // Cible du lien envoyé par resetPasswordForEmail (voir stores/auth.ts)
      path: "/reset-password",
      name: "reset-password",
      component: () => import("@/views/ResetPasswordView.vue"),
      meta: { layout: "split" },
    },
    {
      // Toute adresse inconnue (doit rester la dernière route)
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("@/views/NotFoundView.vue"),
      meta: { layout: "brand" },
    },
  ],
});

function handleLinkError(to: RouteLocationNormalized): RouteLocationRaw {
  if (useUserStore().infos.connected) {
    useAppMessage().warning("Ce lien de confirmation a expiré ou a déjà servi", { duration: 8000 });
    return { path: to.path, query: to.query, hash: "", replace: true };
  }

  return { name: "home", query: { login: "expired" }, replace: true };
}

// Garde l'adresse demandée
function showNotFound(to: RouteLocationNormalized): RouteLocationRaw {
  return {
    name: "not-found",
    params: { pathMatch: to.path.substring(1).split("/") },
    query: to.query,
    hash: to.hash,
  };
}

// Le tableau de bord n'a pas de droit à lui : il suffit d'en avoir un
function canOpen({ meta }: RouteLocationNormalized) {
  const user = useUserStore();

  return meta.permission
    ? user.can(meta.permission)
    : meta.layout !== "admin" || user.infos.permissions.length > 0;
}

router.beforeEach(async to => {
  // On attend la session initiale, le contenu de l'accueil et les réglages du site avant toute navigation
  // (loader affiché par AppLayout)
  await Promise.all([
    useAuthStore().whenReady(),
    useCatalogStore().whenReady(),
    useSiteSettingsStore().whenReady(),
  ]);

  // Lien reçu par mail : Supabase a déjà lu la session dans l'adresse. Sans ce nettoyage, vue-router
  // l'y remettrait, et copier l'adresse donnerait accès au compte
  if (to.hash.includes("access_token=")) {
    return { path: to.path, query: to.query, hash: "", replace: true };
  }

  // Lien reçu par mail, expiré ou déjà utilisé : GoTrue renvoie sur le site avec l'erreur dans l'adresse.
  // /reset-password l'explique dans sa page
  if (to.hash.includes("error_code=") && to.name !== "reset-password") {
    return handleLinkError(to);
  }

  // Route protégée sans session : retour à l'accueil avec la connexion ouverte, puis retour sur la
  // route demandée une fois connecté (voir AuthGate.vue)
  if (to.meta.requiresAuth && !useUserStore().infos.connected) {
    return { name: "home", query: { login: "1", redirect: to.fullPath } };
  }

  if (!canOpen(to)) {
    return showNotFound(to);
  }
});

export default router;
