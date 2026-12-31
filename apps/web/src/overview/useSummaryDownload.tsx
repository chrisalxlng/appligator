import type { Phase } from "@appligator/shared";
import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { usePhaseFlow } from "../phases/phaseQueries.ts";
import { usePhaseName } from "../phases/usePhaseName.ts";
import { usePhasePeriod } from "../phases/usePhasePeriod.ts";
import { SummaryImage } from "./SummaryImage.tsx";
import { svgToPng } from "./svgToPng.ts";

function saveFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // The browser still reads the file after the click.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** The image has to be rendered, but stays hidden: it only exists to be drawn into the file. */
export function useSummaryDownload(phase: Phase) {
  const { t } = useTranslation();
  const { data: flow = [] } = usePhaseFlow(phase.id);
  const imageRef = useRef<HTMLDivElement>(null);
  const title = usePhaseName()(phase);
  const subtitle = [
    usePhasePeriod()(phase),
    t("phases.jobCount", { count: phase.jobCount }),
    t("phases.applicationCount", { count: phase.applicationCount }),
  ].join(" • ");

  const download = useMutation({
    mutationFn: async () => {
      const png = await svgToPng(imageRef.current!.querySelector("svg")!);
      saveFile(png, `Appligator ${title.replaceAll(/[\\/:*?"<>|]/g, "-")}.png`);
    },
  });

  return {
    download,
    isAvailable: flow.length > 0,
    image: flow.length > 0 && (
      <div ref={imageRef} hidden>
        <SummaryImage title={title} subtitle={subtitle} flow={flow} />
      </div>
    ),
  };
}
