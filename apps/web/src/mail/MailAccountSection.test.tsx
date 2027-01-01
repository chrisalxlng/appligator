import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vite-plus/test";
import { aiSettingsFixture, createFakeAiApi } from "../testing/fakeAiApi.ts";
import { createFakeApi } from "../testing/fakeApi.ts";
import { createFakeMailApi, mailAccountFixture } from "../testing/fakeMailApi.ts";
import { renderApp } from "../testing/renderApp.tsx";

beforeEach(() => {
  createFakeApi();
  createFakeAiApi();
});

function mailSection() {
  return screen.findByRole("region", { name: "Email inbox" });
}

async function openAddDrawer() {
  await userEvent.click(await screen.findByRole("button", { name: "Add inbox access" }));
  return screen.findByRole("dialog", { name: "Add inbox access" });
}

async function chooseProvider(drawer: HTMLElement, provider: string) {
  await userEvent.click(within(drawer).getByRole("combobox", { name: "Provider" }));
  await userEvent.click(await screen.findByRole("option", { name: provider }));
}

test("offers to add an inbox access when none is connected", async () => {
  createFakeMailApi();
  renderApp("/app/settings");

  expect(
    await within(await mailSection()).findByRole("button", { name: "Add inbox access" }),
  ).toBeVisible();
});

test("shows the connected inbox without a password", async () => {
  createFakeMailApi(mailAccountFixture);
  renderApp("/app/settings");

  const section = await mailSection();

  expect(
    await within(section).findByRole("button", { name: /^bewerbung@example.com/ }),
  ).toHaveTextContent("bewerbung@example.comimap.example.comUpdated 1 month ago");
});

test("warns about the access to the whole inbox before adding it", async () => {
  createFakeMailApi();
  renderApp("/app/settings");

  const drawer = await openAddDrawer();

  expect(drawer).toHaveTextContent("Appligator can read all emails in this inbox");
});

test("adds a preset provider with its known server", async () => {
  const api = createFakeMailApi();
  renderApp("/app/settings");

  const drawer = await openAddDrawer();
  await chooseProvider(drawer, "GMX");
  expect(drawer).toHaveTextContent("Enable IMAP in the GMX settings");
  expect(within(drawer).queryByLabelText("IMAP server")).toBeNull();
  await userEvent.type(within(drawer).getByLabelText("Username"), "bewerbung@gmx.de");
  await userEvent.type(within(drawer).getByLabelText("Password"), "secret");
  await userEvent.click(within(drawer).getByRole("button", { name: "Add" }));

  await waitFor(() => expect(drawer).not.toBeInTheDocument());
  expect(api.requestsWith("PUT")[0]!.body).toEqual({
    host: "imap.gmx.net",
    username: "bewerbung@gmx.de",
    password: "secret",
  });
  expect(screen.getByText("Inbox access added")).toBeInTheDocument();
  expect(await screen.findByRole("button", { name: /^bewerbung@gmx.de/ })).toBeVisible();
});

test("adds another provider with a custom server", async () => {
  const api = createFakeMailApi();
  renderApp("/app/settings");

  const drawer = await openAddDrawer();
  await chooseProvider(drawer, "Other provider");
  await userEvent.type(within(drawer).getByLabelText("IMAP server"), "imap.my-domain.de");
  await userEvent.type(within(drawer).getByLabelText("Username"), "bewerbung@my-domain.de");
  await userEvent.type(within(drawer).getByLabelText("Password"), "secret");
  await userEvent.click(within(drawer).getByRole("button", { name: "Add" }));

  await waitFor(() => expect(drawer).not.toBeInTheDocument());
  expect(api.requestsWith("PUT")[0]!.body).toMatchObject({ host: "imap.my-domain.de" });
});

test("shows the errors of invalid input without sending it", async () => {
  const api = createFakeMailApi();
  renderApp("/app/settings");

  const drawer = await openAddDrawer();
  await userEvent.click(within(drawer).getByRole("button", { name: "Add" }));

  expect(within(drawer).getByText("Please select a provider.")).toBeVisible();
  expect(within(drawer).getByText("Please enter the username.")).toBeVisible();
  expect(within(drawer).getByText("Please enter the password.")).toBeVisible();
  expect(api.requestsWith("PUT")).toHaveLength(0);
});

test.each([
  ["loginRejected", "The server rejected the login."],
  ["connectionFailed", "The connection to the server failed."],
  [undefined, "The inbox access could not be saved."],
])("explains the failed save %s and keeps the drawer open", async (error, message) => {
  const api = createFakeMailApi();
  api.failWith("PUT /mail/account", error ? 422 : 500, error);
  renderApp("/app/settings");

  const drawer = await openAddDrawer();
  await chooseProvider(drawer, "WEB.DE");
  await userEvent.type(within(drawer).getByLabelText("Username"), "bewerbung@web.de");
  await userEvent.type(within(drawer).getByLabelText("Password"), "wrong");
  await userEvent.click(within(drawer).getByRole("button", { name: "Add" }));

  expect(await within(drawer).findByRole("alert")).toHaveTextContent(message);
});

test("edits the inbox and asks for the password again", async () => {
  const api = createFakeMailApi(mailAccountFixture);
  renderApp("/app/settings");

  await userEvent.click(await screen.findByRole("button", { name: /^bewerbung@example.com/ }));
  const drawer = await screen.findByRole("dialog", { name: "Edit inbox access" });

  expect(within(drawer).getByLabelText("IMAP server")).toHaveValue("imap.example.com");
  expect(within(drawer).getByLabelText("Username")).toHaveValue("bewerbung@example.com");
  expect(within(drawer).getByLabelText("Password")).toHaveValue("");

  await userEvent.click(within(drawer).getByRole("button", { name: "Update" }));
  expect(within(drawer).getByText("Please enter the password.")).toBeVisible();
  expect(api.requestsWith("PUT")).toHaveLength(0);

  await userEvent.type(within(drawer).getByLabelText("Password"), "new-secret");
  await userEvent.click(within(drawer).getByRole("button", { name: "Update" }));

  await waitFor(() => expect(drawer).not.toBeInTheDocument());
  expect(screen.getByText("Inbox access updated")).toBeInTheDocument();
});

test("deletes the inbox access after a confirmation", async () => {
  const api = createFakeMailApi(mailAccountFixture);
  renderApp("/app/settings");

  await userEvent.click(await screen.findByRole("button", { name: "Delete inbox access" }));
  const dialog = await screen.findByRole("alertdialog", { name: "Delete inbox access?" });
  expect(dialog).toHaveTextContent("bewerbung@example.com");
  await userEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

  await waitFor(() => expect(dialog).not.toBeInTheDocument());
  expect(api.requestsWith("DELETE")).toHaveLength(1);
  expect(screen.getByText("Inbox access deleted")).toBeInTheDocument();
  expect(await screen.findByRole("button", { name: "Add inbox access" })).toBeVisible();
});

test("keeps the inbox access and shows an error when deleting it fails", async () => {
  const api = createFakeMailApi(mailAccountFixture);
  api.failWith("DELETE /mail/account", 500);
  renderApp("/app/settings");

  await userEvent.click(await screen.findByRole("button", { name: "Delete inbox access" }));
  const dialog = await screen.findByRole("alertdialog", { name: "Delete inbox access?" });
  await userEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

  expect(
    await within(dialog).findByText("The inbox access could not be deleted. Please try again."),
  ).toBeVisible();
});

test("shows a load error with a retry", async () => {
  const api = createFakeMailApi(mailAccountFixture);
  api.failWith("GET /mail/account", 500);
  renderApp("/app/settings");

  const section = await mailSection();
  await within(section).findByText("Email inbox could not be loaded");
  api.recover();
  await userEvent.click(within(section).getByRole("button", { name: /try again|retry/i }));

  expect(
    await within(section).findByRole("button", { name: /^bewerbung@example.com/ }),
  ).toBeVisible();
});

test("shows when the emails were last retrieved", async () => {
  createFakeMailApi({
    ...mailAccountFixture,
    lastSyncedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  });
  renderApp("/app/settings");

  expect(await screen.findByRole("button", { name: /^bewerbung@example.com/ })).toHaveTextContent(
    "Retrieved 5 minutes ago",
  );
});

test("explains a disrupted retrieval", async () => {
  createFakeMailApi({ ...mailAccountFixture, syncError: "loginRejected" });
  renderApp("/app/settings");

  expect(await within(await mailSection()).findByRole("alert")).toHaveTextContent(
    "The server rejects the login.",
  );
});

test("explains the AI assignment without an AI access", async () => {
  createFakeMailApi(mailAccountFixture);
  renderApp("/app/settings");

  const section = await mailSection();

  expect(await within(section).findByText(/Add an AI access/)).toBeVisible();
  expect(within(section).queryByRole("switch")).toBeNull();
});

test("asks for consent before sending emails to the AI provider", async () => {
  createFakeAiApi(aiSettingsFixture);
  const api = createFakeMailApi(mailAccountFixture);
  renderApp("/app/settings");

  const section = await mailSection();
  const toggle = await within(section).findByRole("switch", { name: "Assign emails with AI" });

  expect(toggle).not.toBeChecked();
  expect(section).toHaveTextContent(
    "subject and text of new emails as well as your applications to OpenAI",
  );

  await userEvent.click(within(section).getByText("Assign emails with AI"));

  await waitFor(() => expect(toggle).toBeChecked());
  expect(api.requestsWith("PUT")[0]).toMatchObject({
    path: "/mail/account/ai-assignment",
    body: { enabled: true },
  });
});

test("shows an error when the consent can't be saved", async () => {
  createFakeAiApi(aiSettingsFixture);
  const api = createFakeMailApi(mailAccountFixture);
  api.failWith("PUT /mail/account/ai-assignment", 500);
  renderApp("/app/settings");

  const section = await mailSection();
  await userEvent.click(await within(section).findByRole("switch"));

  expect(await within(section).findByRole("alert")).toHaveTextContent(
    "The setting could not be saved.",
  );
});

test("lets password managers recognize the credentials", async () => {
  createFakeMailApi();
  renderApp("/app/settings");

  const drawer = await openAddDrawer();

  expect(within(drawer).getByLabelText("Username")).toHaveAttribute("autocomplete", "username");
  expect(within(drawer).getByLabelText("Password")).toHaveAttribute(
    "autocomplete",
    "current-password",
  );
});
