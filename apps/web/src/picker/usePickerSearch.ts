import { useState } from "react";
import { useDebouncedValue } from "../collection/useDebouncedValue.ts";

const searchDelayMs = 200;

export function usePickerSearch() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), searchDelayMs);
  return { search, setSearch, debouncedSearch };
}
