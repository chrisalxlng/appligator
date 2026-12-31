import type { Phase } from "@appligator/shared";
import { Button, EmptyState } from "@appligator/ui";
import { IconPlus } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import emptyIllustration from "../assets/jobs-empty.svg";
import collectionStyles from "../collection/CollectionPage.module.css";
import { LoadError } from "../loading/LoadError.tsx";
import { PageSpinner } from "../loading/PageSpinner.tsx";
import { useDelayedSpinner } from "../loading/useDelayedSpinner.ts";
import { Page } from "../pages/Page.tsx";
import { DocumentTitle } from "../shell/DocumentTitle.tsx";
import { FloatingActions } from "../shell/FloatingActions.tsx";
import { useIsDesktop } from "../shell/useMediaQuery.ts";
import { usePhases } from "./phaseQueries.ts";
import { useSelectedPhase } from "./PhaseSelection.tsx";
import { StartPhaseDrawer } from "./StartPhaseDrawer.tsx";

interface PhaseContentProps {
  title: string;
  children: (phase: Phase) => ReactNode;
}

/** Shows content that belongs to the selected phase, or offers to start the first phase. */
export function PhaseContent({ title, children }: PhaseContentProps) {
  const { t } = useTranslation();
  const phases = usePhases();
  const selectedPhase = useSelectedPhase();
  const showSpinner = useDelayedSpinner(phases.isPending);
  const isDesktop = useIsDesktop();

  if (selectedPhase && !showSpinner) return children(selectedPhase);

  if (phases.isPending || showSpinner) {
    return (
      <Page title={title}>
        <DocumentTitle title={title} />
        {showSpinner && <PageSpinner label={t("phases.loading")} />}
      </Page>
    );
  }

  if (phases.isLoadingError) {
    return (
      <Page title={title} hideHeader={isDesktop}>
        <DocumentTitle title={title} />
        <LoadError
          {...t("phases.loadError", { returnObjects: true })}
          onRetry={() => void phases.refetch()}
        />
      </Page>
    );
  }

  return <NoPhase title={title} />;
}

function NoPhase({ title }: { title: string }) {
  const { t } = useTranslation();
  const isDesktop = useIsDesktop();
  const [isAdding, setIsAdding] = useState(false);

  const addButton = (
    <Button onClick={() => setIsAdding(true)}>
      <IconPlus size={20} stroke={2.4} aria-hidden />
      {t("phases.addTitle")}
    </Button>
  );

  return (
    <Page title={title} hideHeader={isDesktop} className={collectionStyles.empty}>
      <DocumentTitle title={title} />
      <EmptyState
        illustration={<img src={emptyIllustration} alt="" width={210} height={281} />}
        title={t("phases.empty.title")}
        description={t("phases.empty.description")}
        action={isDesktop && addButton}
      />
      {!isDesktop && <FloatingActions>{addButton}</FloatingActions>}
      <StartPhaseDrawer open={isAdding} onOpenChange={setIsAdding} />
    </Page>
  );
}
