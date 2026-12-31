import { Spinner } from "@appligator/ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { LoadError } from "../loading/LoadError.tsx";

interface ActivitiesLoaderProps<Data> {
  query: {
    data: Data | undefined;
    isLoadingError: boolean;
    refetch: () => Promise<unknown>;
  };
  headingLevel: 2 | 3;
  children: (data: Data) => ReactNode;
}

export function ActivitiesLoader<Data>({
  query: { data, isLoadingError, refetch },
  headingLevel,
  children,
}: ActivitiesLoaderProps<Data>) {
  const { t } = useTranslation();

  if (data !== undefined) return children(data);
  if (!isLoadingError) return <Spinner label={t("activities.loading")} />;
  return (
    <LoadError
      {...t("activities.loadError", { returnObjects: true })}
      onRetry={() => void refetch()}
      headingLevel={headingLevel}
    />
  );
}
