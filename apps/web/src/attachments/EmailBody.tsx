import { RichText } from "@appligator/ui";
import { IconChevronDown } from "@tabler/icons-react";
import { useId, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import styles from "./EmailBody.module.css";
import { splitEmailThread } from "./emailThread.ts";

export function EmailBody({ html }: { html: string }) {
  const { t } = useTranslation();
  const listId = useId();
  const { body, earlier } = useMemo(() => splitEmailThread(html), [html]);
  const [showsEarlier, setShowsEarlier] = useState(false);

  return (
    <div className={styles.email}>
      <RichText html={body} headingLevel={3} />
      {earlier.length > 0 && (
        <div className={styles.thread}>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={showsEarlier}
            aria-controls={showsEarlier ? listId : undefined}
            onClick={() => setShowsEarlier((current) => !current)}
          >
            <IconChevronDown
              size={16}
              stroke={2.4}
              aria-hidden
              className={styles.chevron}
              data-open={showsEarlier || undefined}
            />
            {showsEarlier
              ? t("attachments.email.thread.hide", { count: earlier.length })
              : t("attachments.email.thread.show", { count: earlier.length })}
          </button>
          {showsEarlier && (
            <ol id={listId} className={styles.earlier}>
              {earlier.map((message, index) => (
                <li key={index} className={styles.message}>
                  <p className={styles.heading}>{message.heading}</p>
                  <RichText html={message.body} headingLevel={3} />
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
