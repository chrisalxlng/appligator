import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import { vi } from "vite-plus/test";
import { createQueryClient } from "../api/queryClient.ts";
import type { Auth } from "../auth/authenticate.ts";
import { createAppRouter } from "../router.tsx";

// Loads the lazy routes up front, as importing them during the first test may exceed its timeouts.
import.meta.glob(["../pages/*Page.tsx", "../shell/AppShell.tsx", "../*/*Index.tsx"], {
  eager: true,
});

export const testAuth: Auth = {
  user: { name: "Jane Doe", email: "jane@example.com", isDemo: false },
  getToken: async () => "token",
  logout: vi.fn(),
};

export const demoAuth: Auth = {
  ...testAuth,
  user: { name: "Demo User", email: "demo@example.com", isDemo: true },
};

const viewportWidths = { mobile: 402, tablet: 1040, desktop: 1280 };

interface RenderAppOptions {
  viewport?: keyof typeof viewportWidths;
  authenticate?: () => Promise<Auth>;
}

export function renderApp(
  path: string,
  { viewport = "desktop", authenticate = () => Promise.resolve(testAuth) }: RenderAppOptions = {},
) {
  window.innerWidth = viewportWidths[viewport];
  const queryClient = createQueryClient();
  queryClient.setQueryDefaults([], { retry: false });
  const router = createAppRouter(authenticate, {
    history: createMemoryHistory({ initialEntries: [path] }),
    queryClient,
  });
  render(<RouterProvider router={router} />);
  return router;
}
