import {
  createRouter,
  createWebHistory,
  type RouteLocationNormalized,
  type RouteLocationRaw,
} from "vue-router";
import { ADMIN_SECTIONS } from "@/models/AdminSection";
import { useAppMessage } from "@/composables/useAppMessage";
import HomeView from "@/views/HomeView.vue";
import ViewerDiscord from "@/components/ViewerDiscord.vue";
import ViewerYoutube from "@/components/ViewerYoutube.vue";
import AccountView from "@/views/AccountView.vue";
import { useAuthStore } from "@/stores/auth";
import { useCatalogStore } from "@/stores/catalog";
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
      // Sans section dans l'adresse, voir findAdminHome
      path: "/admin",
      name: "admin",
      component: () => import("@/views/admin/AdminView.vue"),
      meta: { requiresAuth: true },
      children: [
        {
          path: "carrousel",
          name: "admin-slides",
          component: () => import("@/views/admin/AdminSlidesView.vue"),
          meta: { permission: "slides" },
        },
        {
          path: "carrousel/nouvelle",
          name: "admin-slide-new",
          component: () => import("@/views/admin/AdminSlideView.vue"),
          meta: { permission: "slides" },
        },
        {
          path: "carrousel/:slideId",
          name: "admin-slide",
          component: () => import("@/views/admin/AdminSlideView.vue"),
          props: true,
          meta: { permission: "slides" },
        },
        {
          path: "apps",
          name: "admin-apps",
          component: () => import("@/views/admin/AdminAppsView.vue"),
          meta: { permission: "apps" },
        },
        {
          path: "apps/nouvelle",
          name: "admin-app-new",
          component: () => import("@/views/admin/AdminAppView.vue"),
          meta: { permission: "apps" },
        },
        {
          path: "apps/:appId",
          name: "admin-app",
          component: () => import("@/views/admin/AdminAppView.vue"),
          props: true,
          meta: { permission: "apps" },
        },
        {
          path: "membres",
          name: "admin-members",
          component: () => import("@/views/admin/AdminMembersView.vue"),
          meta: { permission: "members.read" },
        },
        {
          path: "profils",
          name: "admin-roles",
          component: () => import("@/views/admin/AdminRolesView.vue"),
          meta: { permission: "roles" },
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

function findAdminHome(to: RouteLocationNormalized): RouteLocationRaw {
  const user = useUserStore();
  const section = ADMIN_SECTIONS.find(({ permission }) => user.can(permission));

  return section ? { name: section.routeName, replace: true } : showNotFound(to);
}

router.beforeEach(async to => {
  // On attend la session initiale et le contenu de l'accueil avant toute navigation (loader affiché par
  // AppLayout)
  await Promise.all([useAuthStore().whenReady(), useCatalogStore().whenReady()]);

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

  if (to.name === "admin") {
    return findAdminHome(to);
  }

  if (to.meta.permission && !useUserStore().can(to.meta.permission)) {
    return showNotFound(to);
  }
});

export default router;
