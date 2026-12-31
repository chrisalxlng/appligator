import type { PhaseFlow } from "@appligator/shared";
import { LogoMark } from "@appligator/ui";
import { FlowDiagram } from "./FlowDiagram.tsx";
import { layOutFlow } from "./flowLayout.ts";
import { wrapText } from "./wrapText.ts";

const width = 1200;
const padding = 64;
const headerHeight = 168;
const labelWidth = 80;
const titleLineHeight = 52;
// Hidden text has no size to measure, so the lines are short enough for wide letters as well.
const maxTitleLineLength = 28;

interface SummaryImageProps {
  title: string;
  subtitle: string;
  flow: PhaseFlow;
}

export function SummaryImage({ title, subtitle, flow }: SummaryImageProps) {
  const layout = layOutFlow(flow, width - 2 * padding, labelWidth);
  const titleLines = wrapText(title, maxTitleLineLength);
  const additionalTitleHeight = (titleLines.length - 1) * titleLineHeight;
  const contentTop = padding + additionalTitleHeight;
  const height = contentTop + headerHeight + layout.height + padding;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height}>
      <rect width={width} height={height} fill="var(--background)" />
      <g fontFamily="Geist Variable, system-ui, sans-serif" fill="var(--text-primary)">
        <text x={padding} y={padding + 36} fontSize={44} fontWeight={500} letterSpacing="-0.04em">
          {titleLines.map((line, index) => (
            <tspan key={index} x={padding} dy={index && titleLineHeight}>
              {line}
            </tspan>
          ))}
        </text>
        <LogoMark x={width - padding - 48 - 122} y={padding - 4} />
        <text
          x={width - padding}
          y={padding + 28}
          fontSize={22}
          fontWeight={700}
          letterSpacing="-0.02em"
          textAnchor="end"
        >
          Appligator
        </text>
      </g>
      <text
        x={padding}
        y={contentTop + 76}
        fontFamily="Inter Variable, system-ui, sans-serif"
        fontSize={18}
        fill="var(--text-secondary)"
      >
        {subtitle}
      </text>
      <g transform={`translate(${padding} ${contentTop + headerHeight})`}>
        <FlowDiagram layout={layout} />
      </g>
    </svg>
  );
}
