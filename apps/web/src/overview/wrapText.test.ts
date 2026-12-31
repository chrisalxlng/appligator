import { expect, test } from "vite-plus/test";
import { wrapText } from "./wrapText.ts";

test.each([
  ["Oktober 2026", ["Oktober 2026"]],
  ["Neue Stelle in Hamburg", ["Neue Stelle", "in Hamburg"]],
  ["Anwendungsentwicklung", ["Anwendungsen", "twicklung"]],
  ["Berlin 🐊🐊🐊🐊🐊", ["Berlin 🐊🐊🐊🐊🐊"]],
])("wraps %j", (text, lines) => {
  expect(wrapText(text, 12)).toEqual(lines);
});
