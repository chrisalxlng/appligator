import { ToastProvider } from "@appligator/ui";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  Outlet,
  type RouterHistory,
} from "@tanstack/react-router";
import { createQueryClient } from "./api/queryClient.ts";
import type { Auth } from "./auth/authenticate.ts";
import { LandingPage } from "./landing/LandingPage.tsx";
import { ErrorPage } from "./pages/ErrorPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";

interface RouterContext {
  authenticate: () => Promise<Auth>;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
});

const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/app",
  beforeLoad: async ({ context }) => ({ auth: await context.authenticate() }),
  component: lazyRouteComponent(() => import("./shell/AppShell.tsx"), "AppShell"),
});

const homeRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/",
  component: lazyRouteComponent(() => import("./pages/HomePage.tsx"), "HomePage"),
});

const jobsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/jobs",
  component: lazyRouteComponent(() => import("./pages/JobsPage.tsx"), "JobsPage"),
});

const jobsIndexRoute = createRoute({
  getParentRoute: () => jobsRoute,
  path: "/",
  component: lazyRouteComponent(() => import("./jobs/JobsIndex.tsx"), "JobsIndex"),
});

const jobDetailRoute = createRoute({
  getParentRoute: () => jobsRoute,
  path: "$jobId",
  component: lazyRouteComponent(() => import("./pages/JobDetailPage.tsx"), "JobDetailPage"),
});

const applicationsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/applications",
  component: lazyRouteComponent(() => import("./pages/ApplicationsPage.tsx"), "ApplicationsPage"),
});

const applicationsIndexRoute = createRoute({
  getParentRoute: () => applicationsRoute,
  path: "/",
  component: lazyRouteComponent(
    () => import("./applications/ApplicationsIndex.tsx"),
    "ApplicationsIndex",
  ),
});

const applicationDetailRoute = createRoute({
  getParentRoute: () => applicationsRoute,
  path: "$applicationId",
  component: lazyRouteComponent(
    () => import("./pages/ApplicationDetailPage.tsx"),
    "ApplicationDetailPage",
  ),
});

const emailsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/emails",
  component: lazyRouteComponent(() => import("./pages/EmailsPage.tsx"), "EmailsPage"),
});

const emailsIndexRoute = createRoute({
  getParentRoute: () => emailsRoute,
  path: "/",
  component: lazyRouteComponent(() => import("./mail/EmailsIndex.tsx"), "EmailsIndex"),
});

const emailDetailRoute = createRoute({
  getParentRoute: () => emailsRoute,
  path: "$messageId",
  component: lazyRouteComponent(() => import("./pages/EmailDetailPage.tsx"), "EmailDetailPage"),
});

const activitiesRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/activities",
  validateSearch: ({ show }: Record<string, unknown>): { show?: "upcoming" | "past" } =>
    show === "upcoming" || show === "past" ? { show } : {},
  component: lazyRouteComponent(() => import("./pages/ActivitiesPage.tsx"), "ActivitiesPage"),
});

const settingsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/settings",
  component: lazyRouteComponent(() => import("./pages/SettingsPage.tsx"), "SettingsPage"),
});

const routeTree = rootRoute.addChildren([
  landingRoute,
  appRoute.addChildren([
    homeRoute,
    jobsRoute.addChildren([jobsIndexRoute, jobDetailRoute]),
    applicationsRoute.addChildren([applicationsIndexRoute, applicationDetailRoute]),
    emailsRoute.addChildren([emailsIndexRoute, emailDetailRoute]),
    activitiesRoute,
    settingsRoute,
  ]),
]);

interface AppRouterOptions {
  history?: RouterHistory;
  queryClient?: QueryClient;
}

export function createAppRouter(
  authenticate: () => Promise<Auth>,
  { history, queryClient = createQueryClient() }: AppRouterOptions = {},
) {
  let authentication: Promise<Auth> | undefined;

  return createRouter({
    routeTree,
    history,
    context: { authenticate: () => (authentication ??= authenticate()) },
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
      </QueryClientProvider>
    ),
  });
}
