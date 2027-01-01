import type { Activity } from "@appligator/shared";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vite-plus/test";
import { activityWith, applicationFor, createFakeApi, jobFixture } from "../testing/fakeApi.ts";
import { renderApp } from "../testing/renderApp.tsx";

const application = applicationFor(jobFixture);
const offer = activityWith({
  type: "offerReceived",
  occurredAt: "2026-10-30T09:00:00.000Z",
  responseDeadline: "2100-11-30",
});

function renderApplication(activities: Activity[]) {
  const api = createFakeApi([jobFixture], [application], { [application.id]: activities });
  renderApp(`/app/applications/${application.id}`);
  return api;
}

test("asks for a decision on an open offer until it is made", async () => {
  const api = renderApplication([offer]);

  const hint = await screen.findByRole("region", { name: "Open offer" });
  expect(hint).toHaveTextContent(
    "You have had an open offer since October 30, 2026. Decide by November 30, 2100",
  );

  await userEvent.click(within(hint).getByRole("button", { name: "Add decision" }));
  const picker = await screen.findByRole("dialog", { name: "Add decision" });
  expect(within(picker).getAllByRole("listitem")).toHaveLength(3);
  expect(within(picker).queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();

  await userEvent.click(within(picker).getByRole("button", { name: /^Offer accepted/ }));
  const form = await screen.findByRole("dialog", { name: "Offer accepted" });
  await userEvent.click(within(form).getByRole("button", { name: "Add" }));

  expect(await screen.findByText("Activity added")).toBeInTheDocument();
  expect(api.requestsWith("POST")[0]?.body).toMatchObject({ type: "offerAccepted" });
  await waitFor(() => expect(hint).not.toBeInTheDocument());
  await waitFor(() => expect(picker).not.toBeInTheDocument());
  expect(form).not.toBeInTheDocument();
});

test("opens the appointment of an upcoming interview", async () => {
  renderApplication([
    activityWith({ type: "interviewScheduled", appointmentAt: "2100-01-05T13:00:00.000Z" }),
  ]);

  const hint = await screen.findByRole("region", { name: "Upcoming interview" });
  expect(hint).toHaveTextContent("Your interview takes place on January 5, 2100");
  await userEvent.click(within(hint).getByRole("button", { name: "Open appointment" }));

  const form = await screen.findByRole("dialog", { name: "Interview scheduled" });
  expect(within(form).getByRole("button", { name: "Update" })).toBeVisible();
});

test("offers to take over the terms discussed in a past interview", async () => {
  const api = renderApplication([
    activityWith({ type: "interviewScheduled", appointmentAt: "2026-10-24T13:00:00.000Z" }),
  ]);

  const hint = await screen.findByRole("region", { name: "How did your interview go?" });
  await userEvent.click(within(hint).getByRole("button", { name: "Add held interview" }));
  const form = await screen.findByRole("dialog", { name: "Interview held" });
  await userEvent.click(within(form).getByRole("button", { name: "Add terms" }));
  const terms = await screen.findByRole("dialog", { name: "Add terms" });
  await userEvent.type(within(terms).getByRole("textbox", { name: "Position" }), "Staff Engineer");
  await userEvent.click(within(terms).getByRole("button", { name: "Add" }));
  await userEvent.click(within(form).getByRole("button", { name: "Add" }));

  expect(await screen.findByRole("dialog", { name: "Take over values" })).toBeVisible();
  expect(api.requestsWith("POST")[0]?.body).toMatchObject({
    type: "interviewHeld",
    terms: { position: "Staff Engineer" },
  });
  expect(hint).not.toBeInTheDocument();
});

test.each([
  ["taskReceived", "Open task", "Add submitted task", "Task submitted"],
  ["documentsRequested", "Requested documents", "Add submitted documents", "Documents submitted"],
] as const)("opens the follow-up form of %s directly", async (type, title, action, followUp) => {
  renderApplication([activityWith({ type })]);

  const hint = await screen.findByRole("region", { name: title });
  await userEvent.click(within(hint).getByRole("button", { name: action }));

  expect(await screen.findByRole("dialog", { name: followUp })).toBeVisible();
});

test("shows no hint without an open activity", async () => {
  renderApplication([activityWith()]);

  await screen.findByRole("heading", { name: "Application submitted" });
  expect(screen.queryByRole("region", { name: /open|requested|interview/i })).toBeNull();
});
