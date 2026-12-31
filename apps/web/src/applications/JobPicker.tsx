import type { JobListItem } from "@appligator/shared";
import { Button } from "@appligator/ui";
import { IconPlayerPlay } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useRef, useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { useCreatedLabel } from "../collection/useCreatedLabel.ts";
import { useOpenJobSearch } from "../jobs/jobQueries.ts";
import { PickerOption } from "../picker/PickerOption.tsx";
import { PickerPopup } from "../picker/PickerPopup.tsx";
import { PickerSearchList } from "../picker/PickerSearchList.tsx";
import { usePickerSearch } from "../picker/usePickerSearch.ts";
import { ShortcutTooltip } from "../shortcuts/ShortcutTooltip.tsx";
import { useAltShortcut } from "../shortcuts/useAltShortcut.ts";
import { useShortcutHints } from "../shortcuts/useShortcutHints.ts";
import { ApplyDrawer } from "./ApplyDrawer.tsx";

export function JobPicker() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [apply, setApply] = useState<{ jobId: string | null; open: boolean }>({
    jobId: null,
    open: false,
  });
  const shortcutHints = useShortcutHints();
  useAltShortcut("N", () => setOpen(true));

  function select(job: JobListItem) {
    setOpen(false);
    setApply({ jobId: job.id, open: true });
  }

  return (
    <>
      <ShortcutTooltip hint={shortcutHints?.alt("N")}>
        <Button ref={buttonRef} onClick={() => setOpen(true)} aria-keyshortcuts="Alt+N">
          <IconPlayerPlay size={20} stroke={2.4} aria-hidden />
          {t("applications.apply")}
        </Button>
      </ShortcutTooltip>
      <PickerPopup
        title={t("applications.picker.title")}
        open={open}
        onOpenChange={setOpen}
        inputRef={inputRef}
        buttonRef={buttonRef}
        nextDrawerOpen={apply.open}
      >
        <JobSearch inputRef={inputRef} onSelect={select} />
      </PickerPopup>
      <ApplyDrawer
        jobId={apply.jobId}
        finalFocus={buttonRef}
        open={apply.open}
        onOpenChange={(nextOpen) => setApply((current) => ({ ...current, open: nextOpen }))}
        onApplied={(application) =>
          void navigate({
            to: "/applications/$applicationId",
            params: { applicationId: application.id },
          })
        }
      />
    </>
  );
}

interface JobSearchProps {
  inputRef: RefObject<HTMLInputElement | null>;
  onSelect: (job: JobListItem) => void;
}

function JobSearch({ inputRef, onSelect }: JobSearchProps) {
  const { t } = useTranslation();
  const createdLabel = useCreatedLabel();
  const pickerSearch = usePickerSearch();
  const { debouncedSearch } = pickerSearch;
  const jobs = useOpenJobSearch(debouncedSearch);

  return (
    <PickerSearchList
      items={jobs.data ?? []}
      pickerSearch={pickerSearch}
      onSelect={onSelect}
      itemKey={(job) => job.id}
      renderItem={(job) => (
        <PickerOption
          title={job.position}
          meta={`${job.company} • ${createdLabel(job.createdAt)}`}
        />
      )}
      inputLabel={t("applications.picker.search")}
      placeholder={t("applications.picker.searchPlaceholder")}
      listLabel={t("applications.picker.title")}
      inputRef={inputRef}
      results={jobs}
      texts={{
        loading: t("applications.picker.loading"),
        loadError: t("applications.picker.loadError", { returnObjects: true }),
        noMatches: t("applications.picker.noMatches", { search: debouncedSearch }),
        empty: t("applications.picker.noOpenJobs", { returnObjects: true }),
      }}
    />
  );
}
