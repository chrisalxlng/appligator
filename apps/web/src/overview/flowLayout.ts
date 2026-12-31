import { applicationOutcomes, type ApplicationOutcome, type PhaseFlow } from "@appligator/shared";

type Stage = "applied" | "interviewing" | "offer";
export type FlowStep = Stage | ApplicationOutcome;

export interface FlowNode {
  id: string;
  step: FlowStep;
  count: number;
  x: number;
  y: number;
  height: number;
}

export interface FlowLink {
  id: string;
  source: FlowStep;
  target: FlowStep;
  count: number;
  /** The second half of a ribbon that leads past a stage. */
  isContinuation: boolean;
  path: string;
}

export interface FlowLayout {
  width: number;
  height: number;
  nodes: FlowNode[];
  links: FlowLink[];
}

export const nodeWidth = 6;
const labelHeight = 36;
const nodeGap = 20;
const maxTotalHeight = 240;
const maxHeightPerApplication = 48;
const minNodeHeight = 3;

interface Slot {
  id: string;
  step: FlowStep;
  count: number;
  isPassage: boolean;
}

interface Connection {
  source: string;
  target: string;
  count: number;
}

const passageId = "passage";

function countWhere(flow: PhaseFlow, matches: (path: PhaseFlow[number]) => boolean) {
  return flow.filter(matches).reduce((sum, { count }) => sum + count, 0);
}

function lastStageOf({ interviewed, offered }: PhaseFlow[number]): Stage {
  if (offered) return "offer";
  return interviewed ? "interviewing" : "applied";
}

function connect(flow: PhaseFlow) {
  const interviewed = countWhere(flow, (path) => path.interviewed);
  const interviewedAndOffered = countWhere(flow, (path) => path.interviewed && path.offered);
  const offered = countWhere(flow, (path) => path.offered);
  const offeredDirectly = offered - interviewedAndOffered;
  // Offers without an interview pass the column of the interviews in a lane of their own.
  const hasPassage = interviewed > 0 && offeredDirectly > 0;

  const stages: { step: Stage; count: number }[] = [
    { step: "applied" as const, count: countWhere(flow, () => true) },
    { step: "interviewing" as const, count: interviewed },
    { step: "offer" as const, count: offered },
  ].filter(({ count }) => count > 0);

  const columns: Slot[][] = Array.from({ length: stages.length + 1 }, () => []);
  const connections: Connection[] = [];
  if (hasPassage) {
    columns[1]!.push({ id: passageId, step: "offer", count: offeredDirectly, isPassage: true });
    connections.push(
      { source: "applied", target: passageId, count: offeredDirectly },
      { source: passageId, target: "offer", count: offeredDirectly },
    );
  } else {
    connections.push({ source: "applied", target: "offer", count: offeredDirectly });
  }
  connections.push(
    { source: "applied", target: "interviewing", count: interviewed },
    { source: "interviewing", target: "offer", count: interviewedAndOffered },
  );

  for (const [column, { step, count }] of stages.entries()) {
    columns[column]!.push({ id: step, step, count, isPassage: false });
  }
  for (const [column, { step }] of stages.entries()) {
    for (const outcome of applicationOutcomes) {
      const id = `${step}-${outcome}`;
      const count = countWhere(
        flow,
        (path) => lastStageOf(path) === step && path.outcome === outcome,
      );
      if (count === 0) continue;
      columns[column + 1]!.push({ id, step: outcome, count, isPassage: false });
      connections.push({ source: step, target: id, count });
    }
  }

  return {
    columns: columns.filter((column) => column.length > 0),
    connections: connections.filter(({ count }) => count > 0),
  };
}

function ribbon(x0: number, y0: number, x1: number, y1: number, thickness: number) {
  const middle = (x0 + x1) / 2;
  return [
    `M${x0},${y0}`,
    `C${middle},${y0} ${middle},${y1} ${x1},${y1}`,
    `V${y1 + thickness}`,
    `C${middle},${y1 + thickness} ${middle},${y0 + thickness} ${x0},${y0 + thickness}`,
    "Z",
  ].join("");
}

/** The first column needs room on its left for its label, as the labels sit left of the nodes. */
export function layOutFlow(flow: PhaseFlow, width: number, labelWidth: number): FlowLayout {
  const { columns, connections } = connect(flow);
  const total = countWhere(flow, () => true);
  const scale = Math.min(maxHeightPerApplication, maxTotalHeight / total);

  const slotHeight = ({ count, isPassage }: Slot) =>
    isPassage ? count * scale : Math.max(count * scale, labelHeight);
  const columnHeight = (slots: Slot[]) =>
    slots.reduce((sum, slot) => sum + slotHeight(slot), 0) + (slots.length - 1) * nodeGap;
  const height = Math.max(...columns.map(columnHeight));
  const columnDistance = (width - labelWidth - nodeWidth) / Math.max(columns.length - 1, 1);

  const placed = new Map<string, FlowNode & { isPassage: boolean }>();
  for (const [column, slots] of columns.entries()) {
    let top = (height - columnHeight(slots)) / 2;
    for (const slot of slots) {
      const nodeHeight = Math.max(slot.count * scale, minNodeHeight);
      placed.set(slot.id, {
        ...slot,
        x: labelWidth + column * columnDistance,
        y: top + (slotHeight(slot) - nodeHeight) / 2,
        height: nodeHeight,
      });
      top += slotHeight(slot) + nodeGap;
    }
  }

  const leaving = new Map<string, number>();
  const arriving = new Map<string, number>();
  const yOf = (id: string) => placed.get(id)!.y;
  const links = connections
    .toSorted((a, b) => yOf(a.target) - yOf(b.target) || yOf(a.source) - yOf(b.source))
    .map(({ source, target, count }) => {
      const from = placed.get(source)!;
      const to = placed.get(target)!;
      const thickness = count * scale;
      const fromOffset = leaving.get(source) ?? 0;
      const toOffset = arriving.get(target) ?? 0;
      leaving.set(source, fromOffset + thickness);
      arriving.set(target, toOffset + thickness);
      // Without a node to end at, the ribbon through a passage must not leave a gap.
      const endX = to.isPassage ? to.x + nodeWidth : to.x;
      return {
        id: `${source}-${target}`,
        source: from.isPassage ? ("applied" as const) : from.step,
        target: to.step,
        count,
        isContinuation: from.isPassage,
        path: ribbon(
          from.x + nodeWidth,
          from.y + fromOffset,
          endX,
          to.y + toOffset,
          Math.max(thickness, 1),
        ),
      };
    });

  const nodes = [...placed.values()]
    .filter(({ isPassage }) => !isPassage)
    .map(({ isPassage: _isPassage, ...node }) => node);
  return { width, height, nodes, links };
}
