import type { Phase } from "@appligator/shared";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vite-plus/test";
import {
  activityWith,
  applicationFor,
  createFakeApi,
  jobFixture,
  jobWith,
  phaseWith,
} from "../testing/fakeApi.ts";
import {
  createFakeMailApi,
  mailAccountFixture,
  mailMessageFixture,
} from "../testing/fakeMailApi.ts";
import { renderApp } from "../testing/renderApp.tsx";

const archivedPhase = phaseWith({
  id: "0f0e0d0c-0b0a-4908-8706-050403020100",
  name: "Berlin",
  startedAt: "2024-04-12T09:00:00.000Z",
  completedAt: "2024-06-19T09:00:00.000Z",
});
const archivedJob = jobWith({
  id: "11111111-1111-4111-8111-111111111111",
  position: "Archived Developer",
  phaseId: archivedPhase.id,
});
const archivedApplication = applicationFor(archivedJob);
const activeApplication = applicationFor(jobFixture);

function createApi(phases: Phase[] = [phaseWith(), archivedPhase]) {
  return createFakeApi(
    [jobFixture, archivedJob],
    [activeApplication, archivedApplication],
    {},
    phases,
  );
}

async function openPicker() {
  await userEvent.click(
    await screen.findByRole("button", { name: /^Select application phase, currently/ }),
  );
  return screen.findByRole("dialog", { name: "Select application phase" });
}

async function selectPhase(name: RegExp) {
  await userEvent.click(within(await openPicker()).getByRole("option", { name }));
}

test("shows the active phase on the home page", async () => {
  createApi();
  renderApp("/");

  expect(await screen.findByRole("heading", { level: 1, name: "October 2026" })).toBeVisible();
  const main = screen.getByRole("main");
  expect(main).toHaveTextContent("Active application phase");
  expect(main).toHaveTextContent("StartOctober 17, 2026");
  expect(main).toHaveTextContent("Jobs1");
  expect(main).toHaveTextContent("Applications1");
});

test("shows an archived phase with its period and without actions", async () => {
  createApi();
  renderApp("/");

  await selectPhase(/^Berlin/);

  expect(await screen.findByRole("heading", { level: 1, name: "Berlin" })).toBeVisible();
  expect(screen.getByRole("main")).toHaveTextContent("PeriodApril 12, 2024 – June 19, 2024");
  expect(screen.queryByRole("button", { name: "Complete" })).toBeNull();
});

test("filters the phases and marks the active and the selected one", async () => {
  createApi();
  renderApp("/");
  const picker = await openPicker();

  expect(within(picker).getByRole("option", { name: /October 2026/ })).toHaveTextContent(
    "October 2026Active1 job • 1 applicationselected",
  );
  await userEvent.type(within(picker).getByRole("combobox"), "berl");
  expect(within(picker).getAllByRole("option")).toHaveLength(1);
  await userEvent.type(within(picker).getByRole("combobox"), "x");
  expect(within(picker).getByText("No application phase found for “berlx”.")).toBeVisible();
});

test("lists the jobs and applications of the selected phase without actions", async () => {
  createApi();
  const router = renderApp("/jobs", { viewport: "tablet" });
  await screen.findByRole("link", { name: /Lead Developer Frontend/ });

  await selectPhase(/^Berlin/);

  expect(await screen.findByRole("link", { name: /Archived Developer/ })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Lead Developer Frontend/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Add" })).toBeNull();

  await router.navigate({ to: "/applications" });
  expect(await screen.findByRole("link", { name: /Archived Developer/ })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
});

test("leaves the opened job when selecting another phase", async () => {
  createApi();
  const router = renderApp(`/jobs/${jobFixture.id}`, { viewport: "tablet" });
  await screen.findByRole("article");

  await selectPhase(/^Berlin/);

  await waitFor(() => expect(router.state.location.pathname).toBe("/jobs"));
  expect(await screen.findByRole("link", { name: /Archived Developer/ })).toBeInTheDocument();
});

test("selects the phase of an opened application, which can't be changed once archived", async () => {
  createFakeApi(
    [jobFixture, archivedJob],
    [archivedApplication],
    { [archivedApplication.id]: [activityWith({ type: "noResponse" })] },
    [phaseWith(), archivedPhase],
  );
  renderApp(`/applications/${archivedApplication.id}`);

  expect(
    await screen.findByRole("button", { name: "Select application phase, currently Berlin" }),
  ).toBeInTheDocument();
  const article = await screen.findByRole("article");
  expect(await within(article).findByRole("heading", { name: "No response" })).toBeVisible();
  expect(within(article).queryAllByRole("button")).toEqual([]);
});

test("offers only the application of an archived job", async () => {
  createApi();
  renderApp(`/jobs/${archivedJob.id}`);
  const article = await screen.findByRole("article");

  await waitFor(() => expect(within(article).queryAllByRole("button")).toEqual([]));
  expect(within(article).getByRole("link", { name: "Open application" })).toBeVisible();
});

test("doesn't offer to unassign an email of an archived application", async () => {
  createApi();
  createFakeMailApi(mailAccountFixture, [
    {
      ...mailMessageFixture,
      status: "assigned",
      application: {
        id: archivedApplication.id,
        position: archivedApplication.position,
        phaseId: archivedPhase.id,
      },
    },
  ]);
  renderApp(`/emails/${mailMessageFixture.id}`);
  const article = await screen.findByRole("article");

  await waitFor(() => expect(within(article).queryAllByRole("button")).toEqual([]));
});

test("completes the active phase after a confirmation", async () => {
  const api = createApi();
  renderApp("/");

  await userEvent.click(await screen.findByRole("button", { name: "Complete" }));
  const dialog = await screen.findByRole("alertdialog");
  expect(dialog).toHaveTextContent("Your current phase “October 2026” will be completed");
  expect(dialog).toHaveTextContent("1 pending application of this phase");
  await userEvent.click(within(dialog).getByRole("button", { name: "Complete" }));

  expect(await screen.findByText("Archived application phase")).toBeInTheDocument();
  expect(screen.getByText("Application phase completed")).toBeInTheDocument();
  expect(api.requestsWith("POST").map(({ path }) => path)).toEqual([
    `/phases/${phaseWith().id}/completion`,
  ]);
});

test("keeps the dialog open when completing fails", async () => {
  const api = createApi();
  api.failWith("POST", 500);
  renderApp("/");

  await userEvent.click(await screen.findByRole("button", { name: "Complete" }));
  const dialog = await screen.findByRole("alertdialog");
  await userEvent.click(within(dialog).getByRole("button", { name: "Complete" }));

  expect(await within(dialog).findByRole("alert")).toHaveTextContent("could not be completed");
});

test("starts a new phase only after confirming the completion of the active one", async () => {
  const api = createApi();
  renderApp("/jobs");

  await userEvent.click(
    within(await openPicker()).getByRole("option", { name: "Add application phase" }),
  );
  const drawer = await screen.findByRole("dialog", { name: "Add application phase" });
  await waitFor(() => expect(within(drawer).getByLabelText("Name")).toHaveFocus());
  await userEvent.type(within(drawer).getByLabelText("Name"), "Hamburg");
  await userEvent.click(within(drawer).getByRole("button", { name: "Add" }));
  const dialog = await screen.findByRole("alertdialog");
  expect(dialog).toHaveTextContent("To start a new application phase");
  expect(api.requestsWith("POST")).toEqual([]);
  await userEvent.click(within(dialog).getByRole("button", { name: "Complete" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Hamburg" })).toBeInTheDocument();
  expect(api.requestsWith("POST")[0]).toMatchObject({
    path: "/phases",
    body: { name: "Hamburg", completeActive: true },
  });
});

test("offers to start the first phase", async () => {
  const api = createFakeApi([], [], {}, []);
  renderApp("/jobs");

  await userEvent.click(await screen.findByRole("button", { name: "Add application phase" }));
  const drawer = await screen.findByRole("dialog", { name: "Add application phase" });
  await userEvent.click(within(drawer).getByRole("button", { name: "Add" }));

  expect(await screen.findByText("Active application phase")).toBeInTheDocument();
  expect(api.requestsWith("POST")[0]!.body).toEqual({ name: null, completeActive: false });
});

test("renames the active phase", async () => {
  const api = createApi();
  renderApp("/");

  await userEvent.click(await screen.findByRole("button", { name: "Show more actions" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Edit" }));
  const drawer = await screen.findByRole("dialog", { name: "Edit application phase" });
  await userEvent.type(within(drawer).getByLabelText("Name"), "Munich");
  await userEvent.click(within(drawer).getByRole("button", { name: "Update" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Munich" })).toBeInTheDocument();
  expect(api.requestsWith("PUT")[0]!.body).toEqual({ name: "Munich" });
});

test("offers to retry when the phases can't be loaded", async () => {
  const api = createApi();
  api.failPhases();
  renderApp("/jobs");

  expect(await screen.findByText("The application phases could not be loaded")).toBeVisible();
  api.recover();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByRole("link", { name: /Lead Developer Frontend/ })).toBeInTheDocument();
});
