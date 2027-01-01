import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vite-plus/test";
import { createFakeAiApi } from "../testing/fakeAiApi.ts";
import { applicationFor, createFakeApi, jobFixture } from "../testing/fakeApi.ts";
import {
  createFakeMailApi,
  mailAccountFixture,
  mailMessageFixture,
} from "../testing/fakeMailApi.ts";
import { demoAuth, renderApp } from "../testing/renderApp.tsx";

let api: ReturnType<typeof createFakeApi>;
let mailApi: ReturnType<typeof createFakeMailApi>;

beforeEach(() => {
  api = createFakeApi([jobFixture], [applicationFor(jobFixture)]);
  createFakeAiApi();
  mailApi = createFakeMailApi(mailAccountFixture, [mailMessageFixture]);
});

const introduction = { name: "Welcome to the demo" };

function renderDemo(path: string, options: Parameters<typeof renderApp>[1] = {}) {
  localStorage.setItem("appligator.demoIntroduced", "true");
  return renderApp(path, { authenticate: () => Promise.resolve(demoAuth), ...options });
}

test("explains the demo mode on the first visit only", async () => {
  renderApp("/app/jobs", { authenticate: () => Promise.resolve(demoAuth) });
  const dialog = await screen.findByRole("dialog", introduction);
  expect(dialog).toHaveTextContent("up to 50 jobs, 200 activities and 5 application phases");

  await userEvent.click(within(dialog).getByRole("button", { name: "Explore demo" }));

  expect(localStorage.getItem("appligator.demoIntroduced")).toBe("true");
});

test.each(["desktop", "mobile"] as const)(
  "marks the demo mode and explains it on request on %s",
  async (viewport) => {
    renderDemo("/app/jobs", { viewport });

    const button = await screen.findByRole("button", { name: "Explain demo mode" });
    expect(button).toHaveTextContent("Demo");
    expect(screen.queryByRole("dialog", introduction)).not.toBeInTheDocument();
    await userEvent.click(button);

    expect(await screen.findByRole("dialog", introduction)).toBeInTheDocument();
  },
);

test("does not mention the demo mode to regular users", async () => {
  renderApp("/app/jobs");
  await screen.findByRole("heading", { name: "Jobs" });

  expect(screen.queryByRole("button", { name: "Explain demo mode" })).not.toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("shows the disabled accesses in the settings", async () => {
  renderDemo("/app/settings");

  const ai = await screen.findByRole("region", { name: "AI features" });
  const mail = await screen.findByRole("region", { name: "Email inbox" });

  expect(await within(ai).findByText("Disabled in demo mode")).toBeVisible();
  expect(await within(mail).findByText("Disabled in demo mode")).toBeVisible();
  expect(mail).toHaveTextContent(mailAccountFixture.username);
  expect(within(ai).queryByRole("button")).not.toBeInTheDocument();
  expect(within(mail).queryByRole("button")).not.toBeInTheDocument();
});

test("explains that emails can't be retrieved", async () => {
  renderDemo("/app/emails");

  await userEvent.click(await screen.findByRole("button", { name: "Retrieve" }));

  expect(await screen.findByText("Disabled in demo mode")).toBeInTheDocument();
  expect(mailApi.requestsWith("POST")).toEqual([]);
});

test("explains that emails can't be assigned automatically", async () => {
  renderDemo(`/app/emails/${mailMessageFixture.id}`);

  await userEvent.click(await screen.findByRole("button", { name: "Assign to application" }));
  await userEvent.click(await screen.findByRole("option", { name: /^Assign automatically/ }));

  expect(await screen.findByText("Disabled in demo mode")).toBeInTheDocument();
  expect(mailApi.requestsWith("POST")).toEqual([]);
});

async function openJobForm() {
  await userEvent.click(await screen.findByRole("button", { name: "Add" }));
  return screen.findByRole("dialog", { name: "Add job" });
}

test("explains the missing analysis after pasting a job ad", async () => {
  renderDemo("/app/jobs");
  const drawer = await openJobForm();
  const description = within(drawer).getByRole("textbox", { name: "Description" });

  act(() => description.focus());
  await userEvent.paste("We are looking for a developer. ".repeat(5));
  expect(await within(drawer).findByText("Disabled in demo mode")).toBeVisible();
  await userEvent.click(within(drawer).getByRole("button", { name: "Dismiss" }));

  expect(within(drawer).queryByText("Disabled in demo mode")).not.toBeInTheDocument();
});

test("explains a reached limit", async () => {
  api.failWith("POST", 403, "/jobs", "demoLimitReached");
  renderDemo("/app/jobs");
  const drawer = await openJobForm();

  await userEvent.type(within(drawer).getByRole("textbox", { name: "Company" }), "Initech");
  await userEvent.type(within(drawer).getByRole("textbox", { name: "Position" }), "Developer");
  await userEvent.click(within(drawer).getByRole("button", { name: "Add" }));

  expect(await within(drawer).findByRole("alert")).toHaveTextContent(
    "You have reached a limit of the demo mode.",
  );
});
