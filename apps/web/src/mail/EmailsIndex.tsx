import { Navigate } from "@tanstack/react-router";
import { useSelectedPhase } from "../phases/PhaseSelection.tsx";
import { useIsWide } from "../shell/useMediaQuery.ts";
import { useMailMessages } from "./mailQueries.ts";

export function EmailsIndex() {
  const isWide = useIsWide();
  const firstMessageId = useMailMessages(useSelectedPhase()!.id).data?.[0]?.id;

  if (!isWide || !firstMessageId) return null;
  return <Navigate to="/app/emails/$messageId" params={{ messageId: firstMessageId }} replace />;
}
