import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { authenticate, createDemoLoginUrl } from "./authenticate.ts";

const keycloak = vi.hoisted(() => ({
  init: vi.fn(),
  login: vi.fn(),
  createLoginUrl: vi.fn(),
  logout: vi.fn(),
  updateToken: vi.fn(),
  onTokenExpired: undefined as (() => void) | undefined,
  token: undefined as string | undefined,
  tokenParsed: undefined as Record<string, unknown> | undefined,
}));

vi.mock("keycloak-js", () => ({
  default: vi.fn(function () {
    return keycloak;
  }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

beforeEach(() => {
  vi.clearAllMocks();
  keycloak.init.mockResolvedValue(true);
  keycloak.tokenParsed = { name: "Jane Doe", email: "jane@example.com" };
  keycloak.token = "access-token";
});

test("requires a login before the app starts", async () => {
  await authenticate();

  expect(keycloak.init).toHaveBeenCalledWith({ onLoad: "login-required" });
});

test("provides the logged in user", async () => {
  const { user } = await authenticate();

  expect(user).toEqual({ name: "Jane Doe", email: "jane@example.com", isDemo: false });
});

test("recognizes the demo user", async () => {
  keycloak.tokenParsed = { name: "Demo User", email: "demo@example.com", is_demo: true };

  const { user } = await authenticate();

  expect(user.isDemo).toBe(true);
});

test("logs out and returns to the app", async () => {
  const { logout } = await authenticate();

  await logout();

  expect(keycloak.logout).toHaveBeenCalledWith({ redirectUri: window.location.origin });
});

test("refreshes an expired token", async () => {
  keycloak.updateToken.mockResolvedValue(true);
  await authenticate();

  keycloak.onTokenExpired?.();

  expect(keycloak.updateToken).toHaveBeenCalled();
});

test("asks for a new login when the session has ended", async () => {
  keycloak.updateToken.mockRejectedValue(new Error("Session expired"));
  await authenticate();

  keycloak.onTokenExpired?.();

  await vi.waitFor(() => expect(keycloak.login).toHaveBeenCalled());
});

test("provides a fresh token for API requests", async () => {
  keycloak.updateToken.mockResolvedValue(true);
  const { getToken } = await authenticate();

  await expect(getToken()).resolves.toBe("access-token");
  expect(keycloak.updateToken).toHaveBeenCalledWith(30);
});

test("asks for a new login when no fresh token can be obtained", async () => {
  keycloak.updateToken.mockRejectedValue(new Error("Session expired"));
  const { getToken } = await authenticate();

  await getToken();

  expect(keycloak.login).toHaveBeenCalled();
});

test("fills in the access data of the demo on the login page", async () => {
  vi.stubEnv("VITE_DEMO_EMAIL", "demo@example.com");
  vi.stubEnv("VITE_DEMO_PASSWORD", "demo&password");
  keycloak.createLoginUrl.mockResolvedValue("http://keycloak.test/auth?state=1");

  const url = await createDemoLoginUrl();

  expect(keycloak.createLoginUrl).toHaveBeenCalledWith({
    redirectUri: `${window.location.origin}/app`,
    loginHint: "demo@example.com",
  });
  expect(url).toBe("http://keycloak.test/auth?state=1&password=demo%26password");
  expect(keycloak.init).not.toHaveBeenCalledWith({ onLoad: "login-required" });
});
