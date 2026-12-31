import { expect, test } from "vite-plus/test";
import { applicationPathOf } from "./phase.ts";

test.each([
  ["applied", ["applicationSubmitted"], [false, false, "pending"]],
  ["paused", ["applicationSubmitted", "applicationPaused"], [false, false, "pending"]],
  ["rejected", ["applicationSubmitted", "rejectionReceived"], [false, false, "rejected"]],
  ["offer", ["applicationSubmitted", "offerReceived"], [false, true, "pending"]],
  ["noResponse", ["interviewHeld", "noResponse"], [true, false, "noResponse"]],
  ["accepted", ["interviewHeld", "offerReceived", "offerAccepted"], [true, true, "accepted"]],
  ["declined", ["applicationSubmitted", "offerDeclined"], [false, true, "declined"]],
] as const)("the path of an application with the status %s: %j", (status, types, path) => {
  const [interviewed, offered, outcome] = path;
  expect(applicationPathOf(status, [...types])).toEqual({ interviewed, offered, outcome });
});
