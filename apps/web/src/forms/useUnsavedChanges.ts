import { createContext, useContext, useEffect, useState } from "react";

export const ReportUnsavedChangesContext = createContext<(hasChanges: boolean) => void>(() => {});

/** Reports to the surrounding `FormDrawer` whether the values differ from the initial ones. */
export function useUnsavedChanges(values: unknown) {
  const reportChanges = useContext(ReportUnsavedChangesContext);
  const serializedValues = JSON.stringify(values);
  const [initialValues] = useState(serializedValues);
  const hasChanges = serializedValues !== initialValues;

  useEffect(() => {
    reportChanges(hasChanges);
    return () => reportChanges(false);
  }, [reportChanges, hasChanges]);
}
