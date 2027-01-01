import { ToastProvider } from "@appligator/ui";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  redirect,
  type RouterHistory,
} from "@tanstack/react-router";
import { createQueryClient } from "./api/queryClient.ts";
import { ApplicationsIndex } from "./applications/ApplicationsIndex.tsx";
import type { Auth } from "./auth/authenticate.ts";
import { JobsIndex } from "./jobs/JobsIndex.tsx";
import { EmailsIndex } from "./mail/EmailsIndex.tsx";
import { ActivitiesPage } from "./pages/ActivitiesPage.tsx";
import { ApplicationDetailPage } from "./pages/ApplicationDetailPage.tsx";
import { ApplicationsPage } from "./pages/ApplicationsPage.tsx";
import { ErrorPage } from "./pages/ErrorPage.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { EmailDetailPage } from "./pages/EmailDetailPage.tsx";
import { EmailsPage } from "./pages/EmailsPage.tsx";
import { JobDetailPage } from "./pages/JobDetailPage.tsx";
import { JobsPage } from "./pages/JobsPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";
import { SettingsPage } from "./pages/SettingsPage.tsx";
import { AppShell } from "./shell/AppShell.tsx";

interface RouterContext {
  authenticate: () => Promise<Auth>;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
});

const rootIndexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/app", replace: true });
  },
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/app",
  beforeLoad: async ({ context }) => ({ auth: await context.authenticate() }),
  component: AppShell,
});

const homeRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/",
  component: HomePage,
});

const jobsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/jobs",
  component: JobsPage,
});

const jobsIndexRoute = createRoute({
  getParentRoute: () => jobsRoute,
  path: "/",
  component: JobsIndex,
});

const jobDetailRoute = createRoute({
  getParentRoute: () => jobsRoute,
  path: "$jobId",
  component: JobDetailPage,
});

const applicationsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/applications",
  component: ApplicationsPage,
});

const applicationsIndexRoute = createRoute({
  getParentRoute: () => applicationsRoute,
  path: "/",
  component: ApplicationsIndex,
});

const applicationDetailRoute = createRoute({
  getParentRoute: () => applicationsRoute,
  path: "$applicationId",
  component: ApplicationDetailPage,
});

const emailsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/emails",
  component: EmailsPage,
});

const emailsIndexRoute = createRoute({
  getParentRoute: () => emailsRoute,
  path: "/",
  component: EmailsIndex,
});

const emailDetailRoute = createRoute({
  getParentRoute: () => emailsRoute,
  path: "$messageId",
  component: EmailDetailPage,
});

const activitiesRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/activities",
  validateSearch: ({ show }: Record<string, unknown>): { show?: "upcoming" | "past" } =>
    show === "upcoming" || show === "past" ? { show } : {},
  component: ActivitiesPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "/settings",
  component: SettingsPage,
});

const routeTree = rootRoute.addChildren([
  rootIndexRoute,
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
