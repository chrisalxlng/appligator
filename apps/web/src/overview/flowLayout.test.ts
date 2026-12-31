import type { PhaseFlow } from "@appligator/shared";
import { expect, test } from "vite-plus/test";
import { layOutFlow, nodeWidth } from "./flowLayout.ts";

const flow: PhaseFlow = [
  { interviewed: false, offered: false, outcome: "pending", count: 16 },
  { interviewed: false, offered: false, outcome: "rejected", count: 1 },
  { interviewed: true, offered: false, outcome: "rejected", count: 1 },
  { interviewed: true, offered: false, outcome: "pending", count: 3 },
  { interviewed: true, offered: true, outcome: "accepted", count: 1 },
  { interviewed: false, offered: true, outcome: "declined", count: 2 },
];

function summarize(input: PhaseFlow) {
  return layOutFlow(input, 1000, 100).nodes.map(({ id, count }) => [id, count]);
}

test("splits every stage into the next stage and the outcomes", () => {
  expect(Object.fromEntries(summarize(flow))).toEqual({
    applied: 24,
    interviewing: 5,
    "applied-rejected": 1,
    "applied-pending": 16,
    offer: 3,
    "interviewing-rejected": 1,
    "interviewing-pending": 3,
    "offer-accepted": 1,
    "offer-declined": 2,
  });
});

test("everything that enters a stage leaves it again", () => {
  const { links } = layOutFlow(flow, 1000, 100);
  const sum = (selected: typeof links) => selected.reduce((total, { count }) => total + count, 0);
  const between = (id: string) => links.filter((link) => link.id === id);

  expect(sum(links.filter(({ id }) => id.startsWith("applied-")))).toBe(24);
  expect(sum(links.filter(({ id }) => id.startsWith("interviewing-")))).toBe(5);
  expect(sum(links.filter(({ id }) => id.startsWith("offer-")))).toBe(3);
  expect(sum([...between("passage-offer"), ...between("interviewing-offer")])).toBe(3);
});

test("leaves out stages nobody reached", () => {
  const direct: PhaseFlow = [{ interviewed: false, offered: true, outcome: "accepted", count: 1 }];
  const { nodes, links } = layOutFlow(direct, 1000, 100);

  expect(nodes.map(({ id }) => id)).toEqual(["applied", "offer", "offer-accepted"]);
  expect(links.map(({ id }) => id)).toEqual(["applied-offer", "offer-offer-accepted"]);
});

test("fits the width and keeps room for the labels between the nodes", () => {
  const { nodes, height } = layOutFlow(flow, 360, 80);

  expect(Math.max(...nodes.map(({ x }) => x + nodeWidth))).toBeCloseTo(360);
  expect(Math.min(...nodes.map(({ x }) => x))).toBe(80);
  expect(Math.max(...nodes.map((node) => node.y + node.height))).toBeLessThanOrEqual(height);
  for (const columnX of new Set(nodes.map(({ x }) => x))) {
    const column = nodes.filter(({ x }) => x === columnX);
    const centers = column.map((node) => node.y + node.height / 2).toSorted((a, b) => a - b);
    for (const [index, center] of centers.slice(1).entries()) {
      expect(center - centers[index]!).toBeGreaterThanOrEqual(36);
    }
  }
});
