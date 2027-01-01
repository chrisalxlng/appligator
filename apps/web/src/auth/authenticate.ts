import Keycloak from "keycloak-js";

export interface User {
  name: string;
  email: string;
  isDemo: boolean;
}

export interface Auth {
  user: User;
  getToken: () => Promise<string>;
  logout: () => Promise<void>;
}

const minTokenValiditySeconds = 30;

function createKeycloak() {
  return new Keycloak({
    url: import.meta.env.VITE_KEYCLOAK_URL,
    realm: import.meta.env.VITE_KEYCLOAK_REALM,
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
  });
}

/** Returns the login page with the public access data of the demo already filled in. */
export async function createDemoLoginUrl() {
  const keycloak = createKeycloak();
  await keycloak.init({ checkLoginIframe: false });
  const url = new URL(
    await keycloak.createLoginUrl({
      redirectUri: `${window.location.origin}/app`,
      loginHint: import.meta.env.VITE_DEMO_EMAIL,
    }),
  );
  url.searchParams.set("password", import.meta.env.VITE_DEMO_PASSWORD);
  return url.href;
}

export async function authenticate(): Promise<Auth> {
  const keycloak = createKeycloak();

  keycloak.onTokenExpired = () => {
    keycloak.updateToken().catch(() => keycloak.login());
  };

  await keycloak.init({ onLoad: "login-required" });

  return {
    user: {
      name: keycloak.tokenParsed?.name ?? "",
      email: keycloak.tokenParsed?.email ?? "",
      isDemo: keycloak.tokenParsed?.is_demo === true,
    },
    getToken: async () => {
      try {
        await keycloak.updateToken(minTokenValiditySeconds);
      } catch {
        await keycloak.login();
      }
      return keycloak.token ?? "";
    },
    logout: () => keycloak.logout({ redirectUri: window.location.origin }),
  };
}
