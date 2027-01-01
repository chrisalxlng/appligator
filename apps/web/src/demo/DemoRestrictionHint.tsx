import { Hint } from "@appligator/ui";
import { IconLock } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { Translations } from "../i18n/en.ts";

interface DemoRestrictionHintProps {
  feature: keyof Translations["demo"]["restrictions"];
  dismissButton?: ReactNode;
}

export function DemoRestrictionHint({ feature, dismissButton }: DemoRestrictionHintProps) {
  const { t } = useTranslation();

  return (
    <Hint
      tone="info"
      icon={<IconLock size={20} stroke={2} aria-hidden />}
      title={t("demo.restricted")}
      description={t(`demo.restrictions.${feature}`)}
      dismissButton={dismissButton}
    />
  );
}
