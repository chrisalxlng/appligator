import { useRouteContext } from "@tanstack/react-router";

export function useAuth() {
  return useRouteContext({ from: "/app", select: (context) => context.auth });
}
