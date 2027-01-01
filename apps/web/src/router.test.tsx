import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "i18next";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { JobsPage } from "./pages/JobsPage.tsx";
import { createFakeAiApi } from "./testing/fakeAiApi.ts";
import { createFakeApi } from "./testing/fakeApi.ts";
import { renderApp, testAuth } from "./testing/renderApp.tsx";

vi.mock("./pages/JobsPage.tsx", async (importOriginal) => {
  const { JobsPage } = await importOriginal<typeof import("./pages/JobsPage.tsx")>();
  return { JobsPage: vi.fn(JobsPage) };
});

beforeEach(() => {
  createFakeApi();
  createFakeAiApi();
});

afterEach(async () => {
  await i18n.changeLanguage("en");
  vi.restoreAllMocks();
});

const failingAuthentication = () => Promise.reject(new Error("Keycloak unavailable"));

test("renders the page for the current route", async () => {
  renderApp("/app/jobs");

  expect(await screen.findByRole("heading", { name: "Jobs" })).toBeInTheDocument();
});

test("marks the current route as active in the navigation", async () => {
  renderApp("/app/applications");

  const [sidebarLink] = await screen.findAllByRole("link", { name: "Applications" });
  const [homeLink] = screen.getAllByRole("link", { name: "Home" });

  expect(sidebarLink).toHaveAttribute("data-status", "active");
  expect(homeLink).not.toHaveAttribute("data-status");
});

test("renders the not found page for unknown routes", async () => {
  renderApp("/does-not-exist");

  expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open home page" })).toHaveAttribute("href", "/app");
  expect(document.title).toBe("Page not found • Appligator");
});

test("links the app logo to the home page", async () => {
  renderApp("/app/settings");

  const [logoLink] = await screen.findAllByRole("link", { name: "Open Appligator home page" });

  expect(logoLink).toHaveAttribute("href", "/app");
});

test("renders German texts when the language is German", async () => {
  await i18n.changeLanguage("de");
  renderApp("/app/jobs");

  expect(await screen.findByRole("heading", { name: "Stellen" })).toBeInTheDocument();
  expect(document.title).toBe("Stellen • Appligator");
});

test("opens the home page below /app", async () => {
  const router = renderApp("/");

  expect(await screen.findByRole("link", { name: "Jobs" })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/app");
});

test("logs the user in once for all pages of the app", async () => {
  const authenticate = vi.fn(() => Promise.resolve(testAuth));
  const router = renderApp("/app/jobs", { authenticate });
  await screen.findByRole("heading", { name: "Jobs" });

  await router.navigate({ to: "/app/settings" });

  expect(await screen.findByRole("heading", { level: 1, name: "Settings" })).toBeInTheDocument();
  expect(authenticate).toHaveBeenCalledOnce();
});

test("shows the logged in user in the sidebar and logs them out", async () => {
  renderApp("/app/jobs");

  const account = await screen.findByRole("button", { name: "Open account menu of Jane Doe" });
  expect(account).toHaveTextContent("Jane Doejane@example.com");
  await userEvent.click(account);
  await userEvent.click(await screen.findByRole("menuitem", { name: "Log out" }));

  expect(testAuth.logout).toHaveBeenCalledOnce();
});

test("shows the error page when the authentication fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  renderApp("/app/jobs", { authenticate: failingAuthentication });

  expect(await screen.findByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  expect(document.title).toBe("Something went wrong • Appligator");
});

test("shows the error page when a page fails to render", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(JobsPage).mockImplementation(() => {
    throw new Error("Render failed");
  });
  renderApp("/app/jobs");

  expect(await screen.findByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});

test("reloads the app from the error page", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const reload = vi.fn();
  vi.spyOn(window, "location", "get").mockReturnValue({ reload } as unknown as Location);
  renderApp("/app/jobs", { authenticate: failingAuthentication });

  await userEvent.click(await screen.findByRole("button", { name: "Reload page" }));

  expect(reload).toHaveBeenCalledOnce();
});
