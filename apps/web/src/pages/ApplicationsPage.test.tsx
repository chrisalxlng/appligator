import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { applicationFor, createFakeApi, jobFixture, jobWith } from "../testing/fakeApi.ts";
import { renderApp } from "../testing/renderApp.tsx";

const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
const olderJob = jobWith({
  id: "2b7e4c10-5a3d-4e8f-9b21-0c4d5e6f7a8b",
  company: "Initech GmbH",
  position: "Frontend Developer",
  createdAt: yesterday,
});
const oldestJob = jobWith({
  id: "5c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f",
  company: "Serviceware SE",
  position: "Junior Developer",
  createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
});
const application = applicationFor(jobFixture, { createdAt: new Date().toISOString() });

afterEach(() => {
  vi.useRealTimers();
});

async function openPicker() {
  await userEvent.click(await screen.findByRole("button", { name: "Apply" }));
  const picker = await screen.findByRole("dialog", { name: "Select job" });
  await waitFor(() => expect(within(picker).getByRole("combobox")).toHaveFocus());
  return picker;
}

test("shows an empty state with an apply button when there are no applications", async () => {
  createFakeApi();
  renderApp("/app/applications");

  expect(await screen.findByRole("heading", { name: "No applications yet" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument();
});

test("lists the applications and opens the first one on desktop", async () => {
  createFakeApi([jobFixture], [application]);
  const router = renderApp("/app/applications");

  const card = await screen.findByRole("link", { name: /Lead Developer Frontend/ });
  expect(card).toHaveTextContent("Lead Developer FrontendRandstad Digital Germany AGTodayApplied");
  await waitFor(() =>
    expect(router.state.location.pathname).toBe(`/app/applications/${application.id}`),
  );
});

test("shows the details of an application", async () => {
  createFakeApi([jobFixture], [application]);
  renderApp(`/app/applications/${application.id}`);

  const detail = await screen.findByRole("article");
  const property = (name: string) =>
    within(detail).getByText(name, { selector: "dt > span" }).parentElement!.nextElementSibling;

  expect(within(detail).getByRole("heading", { name: "Lead Developer Frontend" })).toBeVisible();
  expect(property("Status")).toHaveTextContent("Applied");
  expect(property("Applied on")).toHaveTextContent("October 30, 2026");
  expect(within(property("Job") as HTMLElement).getByRole("link")).toHaveAttribute(
    "href",
    `/app/jobs/${jobFixture.id}`,
  );
  expect(property("Salary")).toHaveTextContent("€65,000 – €75,000 / year");
  expect(within(detail).queryByRole("region", { name: "Description" })).not.toBeInTheDocument();
  expect(document.title).toBe("Lead Developer Frontend • Appligator");
});

test("marks applications with a new activity until they are opened", async () => {
  const updated = applicationFor(jobFixture, { isNew: true });
  const api = createFakeApi([jobFixture, olderJob], [updated, applicationFor(olderJob)]);
  renderApp("/app/applications", { viewport: "mobile" });

  const card = await screen.findByRole("link", { name: /Lead Developer Frontend/ });
  expect(card).toHaveTextContent("NewLead Developer Frontend");
  expect(screen.getByRole("link", { name: /Frontend Developer/ })).not.toHaveTextContent("New");
  await userEvent.hover(within(card).getByText("New"));
  expect(await screen.findByText("New activity")).toBeInTheDocument();

  await userEvent.click(card);
  await screen.findByRole("article");
  await waitFor(() =>
    expect(api.requestsWith("POST")).toEqual([
      expect.objectContaining({ path: `/applications/${updated.id}/view` }),
    ]),
  );
  await userEvent.click(screen.getByRole("button", { name: "Close" }));

  await waitFor(() =>
    expect(screen.getByRole("link", { name: /Lead Developer Frontend/ })).not.toHaveTextContent(
      "New",
    ),
  );
});

test("does not mark an application without a new activity as viewed", async () => {
  const api = createFakeApi([jobFixture], [application]);
  renderApp(`/app/applications/${application.id}`);

  await screen.findByRole("article");

  expect(api.requestsWith("POST")).toEqual([]);
});

test("shows that an application does not exist", async () => {
  createFakeApi();
  renderApp("/app/applications/00000000-0000-4000-8000-000000000000");

  expect(await screen.findByRole("heading", { name: "Application not found" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Show all applications" })).toHaveAttribute(
    "href",
    "/app/applications",
  );
});

test("offers to add a job before the open jobs, newest first", async () => {
  createFakeApi([jobFixture, olderJob, oldestJob], [application]);
  renderApp("/app/applications");

  const picker = await openPicker();

  const search = within(picker).getByRole("combobox", { name: "Search jobs" });
  await waitFor(() => expect(search).toHaveFocus());
  const options = await within(picker).findAllByRole("option");
  expect(options.map((option) => option.textContent)).toEqual([
    "Add job",
    "Frontend DeveloperInitech GmbH • Yesterday",
    expect.stringMatching(/^Junior DeveloperServiceware SE • /),
  ]);
  expect(options[0]).toHaveAttribute("data-highlighted");
});

async function submitApplication() {
  const drawer = await screen.findByRole("dialog", { name: "Apply" });
  await userEvent.click(within(drawer).getByRole("button", { name: "Apply" }));
  return drawer;
}

test("applies for the highlighted job with Enter and opens the application", async () => {
  const api = createFakeApi([jobFixture, olderJob, oldestJob]);
  const router = renderApp("/app/applications");
  const picker = await openPicker();
  await within(picker).findAllByRole("option");

  await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
  expect(await screen.findByRole("dialog", { name: "Apply" })).toHaveTextContent(
    "JobFrontend DeveloperInitech GmbH",
  );
  await submitApplication();

  expect(await screen.findByText("Application added")).toBeInTheDocument();
  expect(api.requestsWith("POST")[0]?.body).toMatchObject({ jobId: olderJob.id });
  await waitFor(() =>
    expect(router.state.location.pathname).toMatch(/^\/app\/applications\/[\w-]+$/),
  );
  expect(
    await screen.findByRole("heading", { level: 2, name: "Frontend Developer" }),
  ).toBeVisible();
  expect(screen.queryByRole("dialog", { name: "Select job" })).not.toBeInTheDocument();
});

test("searches the open jobs by company and position", async () => {
  const api = createFakeApi([jobFixture, olderJob, oldestJob]);
  renderApp("/app/applications");
  const picker = await openPicker();

  await userEvent.type(within(picker).getByRole("combobox", { name: "Search jobs" }), "service");

  await waitFor(() =>
    expect(
      within(picker)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual([expect.stringMatching(/^Junior Developer/)]),
  );
  expect(api.requests.at(-1)?.path).toBe("/jobs?status=open&search=service&limit=20");
});

test("explains when no open job matches the search", async () => {
  createFakeApi([jobFixture]);
  renderApp("/app/applications");
  const picker = await openPicker();

  await userEvent.type(within(picker).getByRole("combobox", { name: "Search jobs" }), "xyz");

  expect(await within(picker).findByText("No open job matches “xyz”.")).toBeInTheDocument();
});

test("offers to add a job when there are no open jobs", async () => {
  createFakeApi([jobFixture], [application]);
  renderApp("/app/applications");
  const picker = await openPicker();

  expect(await within(picker).findByText("No open jobs")).toBeInTheDocument();
  expect(within(picker).queryByRole("option")).not.toBeInTheDocument();
  await userEvent.click(within(picker).getByRole("button", { name: "Add job" }));

  const jobDrawer = await screen.findByRole("dialog", { name: "Add job" });
  await userEvent.click(within(jobDrawer).getByRole("button", { name: "Close" }));

  await waitFor(() => expect(screen.getByRole("button", { name: "Apply" })).toHaveFocus());
});

test("adds a job from the picker and goes on with the application for it", async () => {
  const api = createFakeApi([jobFixture]);
  renderApp("/app/applications");
  const picker = await openPicker();

  await userEvent.click(await within(picker).findByRole("option", { name: "Add job" }));
  const jobDrawer = await screen.findByRole("dialog", { name: "Add job" });
  await waitFor(() =>
    expect(within(jobDrawer).getByRole("textbox", { name: "Link" })).toHaveFocus(),
  );
  await userEvent.type(within(jobDrawer).getByRole("textbox", { name: "Company" }), "Initech GmbH");
  await userEvent.type(within(jobDrawer).getByRole("textbox", { name: "Position" }), "Tester");
  await userEvent.click(within(jobDrawer).getByRole("button", { name: "Add" }));

  const applyDrawer = await screen.findByRole("dialog", { name: "Apply" });
  await waitFor(() => expect(applyDrawer).toHaveTextContent("JobTesterInitech GmbH"));
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "Add job" })).not.toBeInTheDocument(),
  );
  await waitFor(() => expect(applyDrawer).toContainElement(document.activeElement as HTMLElement));
  expect(api.requestsWith("POST")).toHaveLength(1);
});

test("keeps the apply drawer open and shows an error when applying fails", async () => {
  const api = createFakeApi([olderJob]);
  api.failWith("POST", 500);
  renderApp("/app/applications");
  const picker = await openPicker();
  await userEvent.click(await within(picker).findByRole("option", { name: /Frontend Developer/ }));

  const drawer = await submitApplication();

  expect(await within(drawer).findByRole("alert")).toHaveTextContent(
    "The activity could not be saved. Please try again.",
  );
});

test("opens the picker as a drawer on mobile", async () => {
  createFakeApi([olderJob]);
  renderApp("/app/applications", { viewport: "mobile" });

  const picker = await openPicker();

  expect(await within(picker).findByRole("option", { name: /Frontend Developer/ })).toBeVisible();
});

test("edits an application", async () => {
  const api = createFakeApi([jobFixture], [application]);
  renderApp(`/app/applications/${application.id}`);
  await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
  const drawer = await screen.findByRole("dialog", { name: "Edit application" });

  const position = within(drawer).getByRole("textbox", { name: "Position" });
  await userEvent.clear(position);
  await userEvent.type(position, "Staff Engineer");
  await userEvent.click(within(drawer).getByRole("button", { name: "Update" }));

  expect(
    await screen.findByRole("heading", { level: 2, name: "Staff Engineer" }),
  ).toBeInTheDocument();
  expect(api.requestsWith("PUT")[0]?.body).toMatchObject({
    company: "Randstad Digital Germany AG",
    position: "Staff Engineer",
    salary: jobFixture.salary,
  });
  expect(screen.getByText("Application updated")).toBeInTheDocument();
});

test("keeps the content and unsaved changes when reloading in the background fails", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const api = createFakeApi([jobFixture], [application]);
  renderApp(`/app/applications/${application.id}`);
  await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
  const drawer = await screen.findByRole("dialog", { name: "Edit application" });
  const position = within(drawer).getByRole("textbox", { name: "Position" });
  await userEvent.clear(position);
  await userEvent.type(position, "Unsaved position");

  api.failWith("GET", 500);
  await vi.advanceTimersByTimeAsync(31_000);
  const requestCount = api.requestsWith("GET").length;
  window.dispatchEvent(new Event("visibilitychange"));
  await waitFor(() => expect(api.requestsWith("GET").length).toBeGreaterThan(requestCount + 2));
  await vi.advanceTimersByTimeAsync(1_000);

  expect(position).toBeInTheDocument();
  expect(position).toHaveValue("Unsaved position");
  expect(screen.queryByText(/could not be loaded/)).toBeNull();
});

test("requires a position when editing an application", async () => {
  const api = createFakeApi([jobFixture], [application]);
  renderApp(`/app/applications/${application.id}`);
  await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
  const drawer = await screen.findByRole("dialog", { name: "Edit application" });

  await userEvent.clear(within(drawer).getByRole("textbox", { name: "Position" }));
  await userEvent.click(within(drawer).getByRole("button", { name: "Update" }));

  expect(await within(drawer).findByText("Please enter a position.")).toBeVisible();
  expect(api.requestsWith("PUT")).toHaveLength(0);
});

test("deletes an application after confirmation", async () => {
  const api = createFakeApi([jobFixture], [application]);
  const router = renderApp(`/app/applications/${application.id}`);

  await userEvent.click(await screen.findByRole("button", { name: "Show more actions" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
  const dialog = await screen.findByRole("alertdialog", { name: "Delete application?" });
  await userEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

  expect(await screen.findByText("Application deleted")).toBeInTheDocument();
  expect(api.requestsWith("DELETE")[0]?.path).toBe(`/applications/${application.id}`);
  await waitFor(() => expect(router.state.location.pathname).toBe("/app/applications"));
});

test("pins an application to a section above the other applications", async () => {
  const other = applicationFor(olderJob, { createdAt: yesterday });
  const api = createFakeApi([jobFixture, olderJob], [application, other]);
  renderApp(`/app/applications/${other.id}`);

  await userEvent.click(await screen.findByRole("button", { name: "Show more actions" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Pin" }));

  expect(api.requestsWith("PUT")).toEqual([
    expect.objectContaining({ path: `/applications/${other.id}/pin`, body: { pinned: true } }),
  ]);
  const pinned = await screen.findByRole("region", { name: "Pinned" });
  expect(within(pinned).getByRole("link", { name: /Applied$/ })).toHaveTextContent(
    "Frontend Developer",
  );
});

test("takes over the pin of the job when applying", async () => {
  createFakeApi([jobWith({ pinned: true })]);
  renderApp("/app/applications");

  const picker = await openPicker();
  await userEvent.click(within(picker).getByRole("option", { name: /Lead Developer Frontend/ }));
  await submitApplication();

  const pinned = await screen.findByRole("region", { name: "Pinned" });
  expect(within(pinned).getByRole("link", { name: /Applied$/ })).toHaveTextContent(
    "Lead Developer Frontend",
  );
});

test("moves the focus into the application drawer after choosing a job with Enter", async () => {
  const api = createFakeApi([jobFixture]);
  renderApp("/app/applications");
  const picker = await openPicker();
  await within(picker).findAllByRole("option");

  await userEvent.keyboard("{ArrowDown}{Enter}");

  const drawer = await screen.findByRole("dialog", { name: "Apply" });
  await within(drawer).findByRole("button", { name: /Apply/ });
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "Select job" })).not.toBeInTheDocument(),
  );
  await waitFor(() => expect(drawer).toContainElement(document.activeElement as HTMLElement));

  await userEvent.keyboard("{Control>}{Enter}{/Control}");

  await waitFor(() => expect(api.requestsWith("POST")).toHaveLength(1));
});

test("returns the focus to the apply button when the application drawer is closed", async () => {
  createFakeApi([jobFixture]);
  renderApp("/app/applications");
  const picker = await openPicker();
  await within(picker).findAllByRole("option");
  await userEvent.keyboard("{ArrowDown}{Enter}");
  const drawer = await screen.findByRole("dialog", { name: "Apply" });

  await userEvent.click(within(drawer).getByRole("button", { name: "Close" }));

  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "Apply" })).not.toBeInTheDocument(),
  );
  await waitFor(() => expect(screen.getByRole("button", { name: "Apply" })).toHaveFocus());
});
