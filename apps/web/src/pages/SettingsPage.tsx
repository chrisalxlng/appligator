import { useTranslation } from "react-i18next";
import { AiSettingsSection } from "../ai/AiSettingsSection.tsx";
import { MailAccountSection } from "../mail/MailAccountSection.tsx";
import { DocumentTitle } from "../shell/DocumentTitle.tsx";
import { Page } from "./Page.tsx";
import styles from "./SettingsPage.module.css";

export function SettingsPage() {
  const { t } = useTranslation();

  const title = t("navigation.settings");

  return (
    <Page title={title} className={styles.page}>
      <DocumentTitle title={title} />
      <AiSettingsSection />
      <MailAccountSection />
    </Page>
  );
}
