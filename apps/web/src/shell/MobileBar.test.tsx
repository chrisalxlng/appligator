import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vite-plus/test";
import { createFakeApi, jobFixture } from "../testing/fakeApi.ts";
import { renderApp } from "../testing/renderApp.tsx";

beforeEach(() => {
  createFakeApi([jobFixture]);
});

async function openMenu() {
  await userEvent.click(await screen.findByRole("button", { name: "Open menu" }));
  return screen.findByRole("dialog", { name: "Menu" });
}

test("navigates from the menu and closes it", async () => {
  const router = renderApp("/app", { viewport: "mobile" });
  const menu = await openMenu();

  await userEvent.click(within(menu).getByRole("link", { name: "Jobs" }));

  await waitFor(() => expect(menu).not.toBeInTheDocument());
  expect(router.state.location.pathname).toBe("/app/jobs");
});

test("closes the menu when choosing the page that is already open", async () => {
  renderApp("/app/jobs", { viewport: "mobile" });
  const menu = await openMenu();

  await userEvent.click(within(menu).getByRole("link", { name: "Jobs" }));

  await waitFor(() => expect(menu).not.toBeInTheDocument());
});

test("shows the sidebar instead of the menu button on desktop", async () => {
  renderApp("/app");

  expect(await screen.findByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Open menu" })).toBeNull();
});
