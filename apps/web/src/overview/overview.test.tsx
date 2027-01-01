import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vite-plus/test";
import {
  activityWith,
  applicationFor,
  createFakeApi,
  jobFixture,
  jobWith,
  phaseWith,
} from "../testing/fakeApi.ts";
import { renderApp } from "../testing/renderApp.tsx";
import { resolveCssVariables, svgToPng } from "./svgToPng.ts";

vi.mock("./svgToPng.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./svgToPng.ts")>()),
  svgToPng: vi.fn(async () => new Blob()),
}));

afterEach(() => {
  vi.restoreAllMocks();
});

const otherJob = jobWith({ id: crypto.randomUUID() });
const interviewed = applicationFor(jobFixture);
const pending = applicationFor(otherJob);

function createApi(phase = phaseWith()) {
  return createFakeApi(
    [jobFixture, otherJob],
    [interviewed, pending],
    {
      [interviewed.id]: [
        activityWith(),
        activityWith({ type: "interviewHeld", occurredAt: "2026-11-02T09:00:00.000Z" }),
      ],
    },
    [phase],
  );
}

test("shows the course of the applications as a table as well", async () => {
  createApi();
  renderApp("/app");

  const table = await screen.findByRole("table", { name: "Overview" });
  const rows = within(table)
    .getAllByRole("row")
    .map((row) => [...row.children].map((cell) => cell.textContent));
  expect(rows).toHaveLength(4);
  expect(rows).toEqual(
    expect.arrayContaining([
      ["Applied", "Interviewing", "1"],
      ["Applied", "Pending", "1"],
      ["Interviewing", "Pending", "1"],
    ]),
  );
});

test("lists an offer without an interview only once", async () => {
  createFakeApi([jobFixture, otherJob], [interviewed, pending], {
    [interviewed.id]: [activityWith({ type: "interviewHeld" })],
    [pending.id]: [activityWith({ type: "offerReceived" })],
  });
  renderApp("/app");

  const table = await screen.findByRole("table", { name: "Overview" });
  expect(within(table).getAllByRole("row", { name: "Applied Offer 1" })).toHaveLength(1);
});

test("explains the overview without applications and offers no download", async () => {
  createFakeApi([jobFixture], [], {}, [phaseWith({ completedAt: "2026-12-01T09:00:00.000Z" })]);
  renderApp("/app");

  expect(await screen.findByText(/^The course of your applications appears here/)).toBeVisible();
  expect(screen.queryByRole("button", { name: "Download summary" })).toBeNull();
});

test("offers to retry when the overview can't be loaded", async () => {
  const api = createApi();
  api.failWith("GET", 500, "/flow");
  renderApp("/app");

  expect(await screen.findByText("The overview could not be loaded")).toBeVisible();
  api.recover();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByRole("table", { name: "Overview" })).toBeInTheDocument();
});

test("downloads the summary with the name of the phase", async () => {
  createApi(phaseWith({ name: "Berlin/Hamburg", completedAt: "2026-12-01T09:00:00.000Z" }));
  URL.createObjectURL = vi.fn(() => "blob:summary");
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  renderApp("/app");

  await userEvent.click(await screen.findByRole("button", { name: "Download summary" }));

  await vi.waitFor(() => expect(click).toHaveBeenCalledOnce());
  expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe(
    "Appligator Berlin-Hamburg.png",
  );
  const image = vi.mocked(svgToPng).mock.calls[0]![0];
  expect(image).toHaveTextContent("October 17, 2026 – December 1, 2026 • 2 jobs • 2 applications");
  expect(image).not.toHaveTextContent(jobFixture.company);
});

test("wraps a long phase name in the summary", async () => {
  createApi(phaseWith({ name: "Senior Frontend Developer in Hamburg or fully remote" }));
  renderApp("/app");
  await screen.findByRole("table", { name: "Overview" });

  expect(screen.getByText("Senior Frontend Developer in")).toBeInTheDocument();
  expect(screen.getByText("Hamburg or fully remote")).toBeInTheDocument();
});

test("offers the download of an active phase in its menu and reports a failure", async () => {
  createApi();
  vi.mocked(svgToPng).mockRejectedValueOnce(new Error("Drawing failed"));
  renderApp("/app");
  await screen.findByRole("table", { name: "Overview" });

  await userEvent.click(screen.getByRole("button", { name: "Show more actions" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Download summary" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("The summary could not be created.");
});

test("replaces the variables of the design system with their values", () => {
  document.documentElement.style.setProperty("--fill", " #e6eef0");

  expect(
    resolveCssVariables('<rect fill="var(--fill)"/>', getComputedStyle(document.documentElement)),
  ).toBe('<rect fill="#e6eef0"/>');
});
