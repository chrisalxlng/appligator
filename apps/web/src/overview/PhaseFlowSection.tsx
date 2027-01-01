import { Spinner } from "@appligator/ui";
import type { Phase, PhaseFlow } from "@appligator/shared";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Section } from "../collection/DetailView.tsx";
import { LoadError } from "../loading/LoadError.tsx";
import { usePhaseFlow } from "../phases/phaseQueries.ts";
import a11y from "../styles/visuallyHidden.module.css";
import { FlowDiagram, useFlowStepLabel } from "./FlowDiagram.tsx";
import { layOutFlow, type FlowLayout } from "./flowLayout.ts";
import styles from "./PhaseFlowSection.module.css";

const initialWidth = 720;
const compactWidth = 480;

export function PhaseFlowSection({ phase }: { phase: Phase }) {
  const { t } = useTranslation();
  const flow = usePhaseFlow(phase.id);

  return (
    <Section title={t("overview.title")} headingLevel={2}>
      {flow.isPending ? (
        <Spinner label={t("overview.loading")} />
      ) : flow.isLoadingError ? (
        <LoadError
          {...t("overview.loadError", { returnObjects: true })}
          onRetry={() => void flow.refetch()}
          headingLevel={3}
        />
      ) : flow.data.length === 0 ? (
        <p className={styles.empty}>{t("overview.empty")}</p>
      ) : (
        <ResponsiveFlow flow={flow.data} />
      )}
    </Section>
  );
}

export function ResponsiveFlow({ flow }: { flow: PhaseFlow }) {
  const [width, setWidth] = useState(initialWidth);
  const observeWidth = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const isCompact = width < compactWidth;
  const layout = layOutFlow(flow, width, isCompact ? 60 : 74);

  return (
    <div ref={observeWidth} className={styles.diagram}>
      <svg width={layout.width} height={layout.height} aria-hidden>
        <FlowDiagram layout={layout} fontSize={isCompact ? 11 : undefined} />
      </svg>
      <FlowTable layout={layout} />
    </div>
  );
}

function FlowTable({ layout }: { layout: FlowLayout }) {
  const { t } = useTranslation();
  const label = useFlowStepLabel();

  return (
    <table className={a11y.visuallyHidden}>
      <caption>{t("overview.title")}</caption>
      <thead>
        <tr>
          <th scope="col">{t("overview.from")}</th>
          <th scope="col">{t("overview.to")}</th>
          <th scope="col">{t("overview.count")}</th>
        </tr>
      </thead>
      <tbody>
        {layout.links
          .filter(({ isContinuation }) => !isContinuation)
          .map(({ id, source, target, count }) => (
            <tr key={id}>
              <td>{label(source)}</td>
              <td>{label(target)}</td>
              <td>{count}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}
