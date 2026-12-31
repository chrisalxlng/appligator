import type { StatusCount } from "@appligator/shared";
import { useTranslation } from "react-i18next";
import { OptionFilter } from "./OptionFilter.tsx";
import { minFilterStatuses } from "./useStatusFilter.ts";

interface StatusFilterProps<Status extends string> {
  counts: StatusCount<Status>[];
  selected: Status | null;
  onSelect: (status: Status | null) => void;
  statusLabel: (status: Status) => string;
}

export function StatusFilter<Status extends string>({
  counts,
  selected,
  onSelect,
  statusLabel,
}: StatusFilterProps<Status>) {
  const { t } = useTranslation();

  if (counts.length < minFilterStatuses) return null;

  const total = counts.reduce((sum, { count }) => sum + count, 0);
  return (
    <OptionFilter<Status | null>
      label={t("common.statusFilter")}
      options={[
        { value: null, count: total, label: t("common.allStatuses") },
        ...counts.map(({ status, count }) => ({
          value: status,
          count,
          label: statusLabel(status),
        })),
      ]}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
