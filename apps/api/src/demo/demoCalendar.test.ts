import { expect, test } from "vite-plus/test";
import { createDemoCalendar } from "./demoCalendar.ts";

const friday = new Date("2027-01-15T12:00:00Z");

test("moves past dates back and upcoming dates ahead to a workday", () => {
  const { dateIn, timeBefore } = createDemoCalendar(friday);

  expect(dateIn(1)).toBe("2027-01-18");
  expect(timeBefore(5, "09:00").toISOString()).toBe("2027-01-08T08:00:00.000Z");
});

test("keeps workdays", () => {
  expect(createDemoCalendar(friday).dateIn(4)).toBe("2027-01-19");
});

test("uses the local time in Germany in winter and summer", () => {
  const { timeIn } = createDemoCalendar(friday);

  expect(timeIn(3, "14:00").toISOString()).toBe("2027-01-18T13:00:00.000Z");
  expect(timeIn(178, "14:00").toISOString()).toBe("2027-07-12T12:00:00.000Z");
});

test("starts from the local day shortly after midnight", () => {
  const { dateIn } = createDemoCalendar(new Date("2027-01-17T23:30:00Z"));

  expect(dateIn(0)).toBe("2027-01-18");
});
