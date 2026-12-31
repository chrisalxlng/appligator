import { useInfoToast } from "@appligator/ui";
import { IconMail } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { invalidateAllApplications } from "../applications/applicationQueries.ts";
import { useActivePhase } from "../phases/PhaseSelection.tsx";
import {
  invalidateMailAccount,
  invalidateMailCollections,
  useAllMailStatusCounts,
} from "./mailQueries.ts";

function totalOf(counts: { count: number }[]) {
  return counts.reduce((sum, { count }) => sum + count, 0);
}

function automaticOf(counts: { status: string; count: number }[]) {
  return counts.find(({ status }) => status === "autoAssigned")?.count ?? 0;
}

export function useNewMailNotification() {
  const { t } = useTranslation();
  const { data: counts } = useAllMailStatusCounts();
  const queryClient = useQueryClient();
  const showInfo = useInfoToast();
  const hasActivePhase = useActivePhase() !== undefined;
  const previousCounts = useRef(counts);

  useEffect(() => {
    if (!counts) return;

    const previous = previousCounts.current;
    previousCounts.current = counts;
    if (!previous) return;

    const newMails = totalOf(counts) - totalOf(previous);
    const newlyAssigned = automaticOf(counts) - automaticOf(previous);
    if (newMails <= 0 && newlyAssigned <= 0) return;

    void invalidateMailCollections(queryClient);
    void invalidateMailAccount(queryClient);
    if (newlyAssigned > 0) {
      void invalidateAllApplications(queryClient);
      showInfo(t("emails.toast.autoAssigned", { count: newlyAssigned }), IconMail);
    }
    const unassignedMails = newMails - newlyAssigned;
    // Without an active phase there is no list yet that shows them.
    if (unassignedMails > 0 && hasActivePhase) {
      showInfo(t("emails.toast.newMails", { count: unassignedMails }), IconMail);
    }
  }, [counts, hasActivePhase, queryClient, showInfo, t]);
}
