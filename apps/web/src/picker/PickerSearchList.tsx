import { SearchList, Spinner, type SearchListProps } from "@appligator/ui";
import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { LoadError } from "../loading/LoadError.tsx";
import styles from "./picker.module.css";
import type { usePickerSearch } from "./usePickerSearch.ts";

interface Message {
  title: string;
  description: string;
}

interface PickerSearchListProps<Item> extends Omit<
  SearchListProps<Item>,
  "search" | "onSearchChange" | "status"
> {
  pickerSearch: ReturnType<typeof usePickerSearch>;
  results: UseQueryResult<unknown[]>;
  texts: { loading: string; loadError: Message; noMatches: string; empty: Message };
  emptyAction?: ReactNode;
}

export function PickerSearchList<Item>({
  pickerSearch: { search, setSearch, debouncedSearch },
  results,
  texts,
  emptyAction,
  ...listProps
}: PickerSearchListProps<Item>) {
  return <SearchList {...listProps} search={search} onSearchChange={setSearch} status={status()} />;

  function status() {
    if (results.isPending) return <Spinner label={texts.loading} />;

    if (results.isLoadingError)
      return <LoadError {...texts.loadError} onRetry={() => void results.refetch()} />;

    if (results.data.length > 0) return null;

    if (debouncedSearch) return <p>{texts.noMatches}</p>;

    return (
      <>
        <p className={styles.statusTitle}>{texts.empty.title}</p>
        <p>{texts.empty.description}</p>
        {emptyAction && <div className={styles.emptyAction}>{emptyAction}</div>}
      </>
    );
  }
}
