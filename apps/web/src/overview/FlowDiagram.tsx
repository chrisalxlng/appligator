import { useTranslation } from "react-i18next";
import { nodeWidth, type FlowLayout, type FlowStep } from "./flowLayout.ts";

const colors: Record<FlowStep, string> = {
  applied: "var(--fill-press)",
  interviewing: "var(--info-fill-hover)",
  offer: "var(--highlight-fill-hover)",
  accepted: "var(--success-fill-hover)",
  declined: "var(--destructive-surface-fill-hover)",
  rejected: "var(--destructive-surface-fill-hover)",
  withdrawn: "var(--destructive-surface-fill-hover)",
  noResponse: "var(--fill-press)",
  pending: "var(--fill-press)",
};

const labelGap = 8;

export function useFlowStepLabel() {
  const { t } = useTranslation();
  return (step: FlowStep) =>
    step === "pending" ? t("overview.pending") : t(`applications.status.${step}`);
}

interface FlowDiagramProps {
  layout: FlowLayout;
  fontSize?: number;
}

/**
 * Draws with attributes instead of classes, because the downloaded image has no stylesheet.
 */
export function FlowDiagram({ layout, fontSize = 13 }: FlowDiagramProps) {
  const label = useFlowStepLabel();

  return (
    <g fontFamily="Inter Variable, system-ui, sans-serif" fontSize={fontSize} textAnchor="end">
      {layout.links.map(({ id, source, target, count, path }) => (
        <path key={id} d={path} fill={colors[target]} fillOpacity={0.4}>
          <title>{`${label(source)} → ${label(target)}: ${count}`}</title>
        </path>
      ))}
      {layout.nodes.map(({ id, step, count, x, y, height }) => (
        <g key={id}>
          <rect
            x={x}
            y={y}
            width={nodeWidth}
            height={height}
            rx={Math.min(nodeWidth, height) / 2}
            fill={colors[step]}
          />
          <g
            stroke="var(--background)"
            strokeWidth={3}
            strokeOpacity={0.7}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            <text
              x={x - labelGap}
              y={y + height / 2 - 3}
              fontWeight={600}
              fill="var(--text-primary)"
            >
              {label(step)}
            </text>
            <text x={x - labelGap} y={y + height / 2 + 14} fill="var(--text-secondary)">
              {count}
            </text>
          </g>
        </g>
      ))}
    </g>
  );
}
