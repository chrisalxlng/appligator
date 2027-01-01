import type { JobListItem } from "@appligator/shared";
import { Button } from "@appligator/ui";
import { IconPlayerPlay, IconPlus } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useRef, useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { useCreatedLabel } from "../collection/useCreatedLabel.ts";
import { JobFormDrawer } from "../jobs/JobFormDrawer.tsx";
import { useOpenJobSearch } from "../jobs/jobQueries.ts";
import pickerStyles from "../picker/picker.module.css";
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
  const [isAdding, setIsAdding] = useState(false);
  const shortcutHints = useShortcutHints();
  useAltShortcut("N", () => setOpen(true));

  function select(jobId: string) {
    setOpen(false);
    setApply({ jobId, open: true });
  }

  function add() {
    setOpen(false);
    setIsAdding(true);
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
        nextDrawerOpen={isAdding || apply.open}
      >
        <JobSearch inputRef={inputRef} onSelect={select} onAdd={add} />
      </PickerPopup>
      <JobFormDrawer
        open={isAdding}
        onOpenChange={setIsAdding}
        onSaved={(job) => select(job.id)}
        // Closing must not take the focus back from the drawer that opens for the new job.
        finalFocus={apply.open ? false : buttonRef}
      />
      <ApplyDrawer
        jobId={apply.jobId}
        finalFocus={buttonRef}
        open={apply.open}
        onOpenChange={(nextOpen) => setApply((current) => ({ ...current, open: nextOpen }))}
        onApplied={(application) =>
          void navigate({
            to: "/app/applications/$applicationId",
            params: { applicationId: application.id },
          })
        }
      />
    </>
  );
}

const addOption = "add";

interface JobSearchProps {
  inputRef: RefObject<HTMLInputElement | null>;
  onSelect: (jobId: string) => void;
  onAdd: () => void;
}

function JobSearch({ inputRef, onSelect, onAdd }: JobSearchProps) {
  const { t } = useTranslation();
  const createdLabel = useCreatedLabel();
  const pickerSearch = usePickerSearch();
  const { debouncedSearch } = pickerSearch;
  const jobs = useOpenJobSearch(debouncedSearch);

  return (
    <PickerSearchList<JobListItem | typeof addOption>
      items={[...(debouncedSearch ? [] : [addOption as typeof addOption]), ...(jobs.data ?? [])]}
      pickerSearch={pickerSearch}
      onSelect={(option) => (option === addOption ? onAdd() : onSelect(option.id))}
      itemKey={(option) => (option === addOption ? option : option.id)}
      renderItem={(option) =>
        option === addOption ? (
          <span className={pickerStyles.action}>{t("jobs.form.addTitle")}</span>
        ) : (
          <PickerOption
            title={option.position}
            meta={`${option.company} • ${createdLabel(option.createdAt)}`}
          />
        )
      }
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
      emptyAction={
        <Button onClick={onAdd}>
          <IconPlus size={20} stroke={2.4} aria-hidden />
          {t("jobs.form.addTitle")}
        </Button>
      }
    />
  );
}
