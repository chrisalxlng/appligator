import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "i18next";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { createDemoLoginUrl } from "../auth/authenticate.ts";
import { createFakeApi } from "../testing/fakeApi.ts";
import { renderApp, testAuth } from "../testing/renderApp.tsx";

vi.mock("../auth/authenticate.ts", () => ({ createDemoLoginUrl: vi.fn() }));

const { location } = window;
const assign = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  createFakeApi();
  vi.stubGlobal("location", Object.assign(new URL("http://appligator.test/"), { assign }));
});

afterEach(async () => {
  await i18n.changeLanguage("en");
  vi.stubGlobal("location", location);
});

test("presents the app without a login", async () => {
  const authenticate = vi.fn(async () => testAuth);
  renderApp("/", { authenticate });

  expect(
    await screen.findByRole("heading", { level: 1, name: "All your applications in one place" }),
  ).toBeInTheDocument();
  const features = screen.getByRole("region", { name: "What Appligator does for you" });
  expect(within(features).getAllByRole("heading", { level: 3 })).toHaveLength(4);
  expect(authenticate).not.toHaveBeenCalled();
  expect(document.title).toBe("All your applications in one place • Appligator");
});

test("logs in and opens the home page", async () => {
  const authenticate = vi.fn(async () => testAuth);
  const router = renderApp("/", { authenticate });

  await userEvent.click(await screen.findByRole("link", { name: "Log in" }));

  expect(await screen.findByRole("link", { name: "Jobs" })).toBeInTheDocument();
  expect(authenticate).toHaveBeenCalledOnce();
  expect(router.state.location.pathname).toBe("/app");
});

test("opens the login page of the demo", async () => {
  vi.mocked(createDemoLoginUrl).mockResolvedValue("http://keycloak.test/demo");
  renderApp("/");

  const [demoButton] = await screen.findAllByRole("button", { name: "Try demo" });
  await userEvent.click(demoButton!);

  await vi.waitFor(() => expect(assign).toHaveBeenCalledWith("http://keycloak.test/demo"));
});

test("shows an error when the demo cannot be started, and allows another try", async () => {
  vi.mocked(createDemoLoginUrl)
    .mockRejectedValueOnce(new Error("Crypto unavailable"))
    .mockResolvedValue("http://keycloak.test/demo");
  renderApp("/");

  const [demoButton] = await screen.findAllByRole("button", { name: "Try demo" });
  await userEvent.click(demoButton!);
  const error = await screen.findByText("The demo could not be started. Please try again.");
  await userEvent.click(demoButton!);

  await vi.waitFor(() => expect(assign).toHaveBeenCalledWith("http://keycloak.test/demo"));
  expect(error).not.toBeInTheDocument();
});

test("shows German texts and screenshots", async () => {
  await i18n.changeLanguage("de");
  renderApp("/");

  expect(await screen.findByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/app");
  expect(screen.getByRole("img", { name: /^Appligator mit/ })).toHaveAttribute(
    "src",
    expect.stringContaining("desktop-de"),
  );
});
