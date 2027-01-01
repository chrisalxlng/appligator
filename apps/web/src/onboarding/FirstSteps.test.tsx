import type { Phase } from "@appligator/shared";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { aiSettingsFixture, createFakeAiApi } from "../testing/fakeAiApi.ts";
import { applicationFor, createFakeApi, jobFixture, phaseWith } from "../testing/fakeApi.ts";
import { createFakeMailApi } from "../testing/fakeMailApi.ts";
import { demoAuth, renderApp } from "../testing/renderApp.tsx";

beforeEach(() => localStorage.clear());

afterEach(() => {
  vi.restoreAllMocks();
});

const newPhase = phaseWith();
const archivedPhase = phaseWith({
  id: "0f0e0d0c-0b0a-4908-8706-050403020100",
  startedAt: "2024-04-12T09:00:00.000Z",
  completedAt: "2024-06-19T09:00:00.000Z",
});

interface Data {
  jobs?: Parameters<typeof createFakeApi>[0];
  applications?: Parameters<typeof createFakeApi>[1];
  phases?: Phase[];
}

function createApis({ jobs = [], applications = [], phases = [newPhase] }: Data = {}) {
  createFakeApi(jobs, applications, {}, phases);
  createFakeAiApi();
  createFakeMailApi();
}

function findFirstSteps() {
  return screen.findByRole("region", { name: "First steps" });
}

async function expectNoFirstSteps() {
  await screen.findByRole("region", { name: "Overview" });
  await expect(screen.findByRole("region", { name: "First steps" })).rejects.toThrow();
}

test("welcomes new users", async () => {
  createApis({ phases: [] });
  renderApp("/app");

  expect(await screen.findByRole("heading", { name: "Welcome to Appligator" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Add application phase" })).toBeVisible();
});

test("guides through the first phase", async () => {
  createApis();
  const router = renderApp("/app");

  const steps = within(await findFirstSteps()).getAllByRole("link");
  expect(steps.map((step) => step.getAttribute("href"))).toEqual([
    "/app/settings",
    "/app/jobs",
    "/app/applications",
    "/app/settings",
  ]);
  expect(screen.queryByText("(done)")).not.toBeInTheDocument();

  await userEvent.click(steps[1]!);
  await vi.waitFor(() => expect(router.state.location.pathname).toBe("/app/jobs"));
});

test("marks the steps that are done", async () => {
  createFakeApi([jobFixture], [], {}, [newPhase]);
  createFakeAiApi(aiSettingsFixture);
  createFakeMailApi();
  renderApp("/app");

  const firstSteps = within(await findFirstSteps());
  expect(firstSteps.getByRole("link", { name: /^Add AI access\s*\(done\)/ })).toBeVisible();
  expect(firstSteps.getByRole("link", { name: /^Add job\s*\(done\)/ })).toBeVisible();
  expect(firstSteps.getAllByText("(done)")).toHaveLength(2);
});

test("stays hidden once dismissed", async () => {
  createApis();
  renderApp("/app");

  const firstSteps = await findFirstSteps();
  await userEvent.click(within(firstSteps).getByRole("button", { name: "Hide" }));

  expect(firstSteps).not.toBeInTheDocument();
  expect(localStorage.getItem("appligator.firstStepsDismissed")).toBe("true");
});

test("doesn't show the first steps after they were dismissed earlier", async () => {
  localStorage.setItem("appligator.firstStepsDismissed", "true");
  createApis();
  renderApp("/app");

  await expectNoFirstSteps();
});

test.each<[string, Data]>([
  ["the first application", { jobs: [jobFixture], applications: [applicationFor(jobFixture)] }],
  ["an earlier phase", { phases: [newPhase, archivedPhase] }],
])("doesn't show the first steps after %s", async (_, data) => {
  createApis(data);
  renderApp("/app");

  await expectNoFirstSteps();
});

test("doesn't show the first steps in demo mode", async () => {
  localStorage.setItem("appligator.demoIntroduced", "true");
  createApis();
  renderApp("/app", { authenticate: async () => demoAuth });

  await expectNoFirstSteps();
});
