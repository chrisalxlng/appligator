import { Button, ErrorMessage, LinkButton } from "@appligator/ui";
import { IconArrowRight } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { useState, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { createDemoLoginUrl } from "../auth/authenticate.ts";
import { Brand } from "../shell/Brand.tsx";
import { DocumentTitle } from "../shell/DocumentTitle.tsx";
import { Footer } from "../shell/Footer.tsx";
import { CaptureVisual, EmailsVisual, OverviewVisual, StepsVisual } from "./FeatureVisuals.tsx";
import styles from "./LandingPage.module.css";
import { useScreenshots } from "./useScreenshots.ts";

const features: {
  key: "capture" | "steps" | "emails" | "overview";
  visual: ComponentType;
}[] = [
  { key: "capture", visual: CaptureVisual },
  { key: "steps", visual: StepsVisual },
  { key: "emails", visual: EmailsVisual },
  { key: "overview", visual: OverviewVisual },
];

export function LandingPage() {
  const { t } = useTranslation();
  const screenshots = useScreenshots();

  return (
    <div className={styles.page}>
      <DocumentTitle title={t("landing.title")} />
      <header className={styles.header}>
        <Brand />
        <LinkButton variant="surface" render={<Link to="/app" />}>
          {t("landing.login")}
        </LinkButton>
      </header>
      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.title}>{t("landing.title")}</h1>
          <p className={styles.lead}>{t("landing.description")}</p>
          <DemoButton />
          <picture className={styles.screenshot}>
            <source media="(width < 768px)" srcSet={screenshots.mobile} width={390} height={600} />
            <img
              src={screenshots.desktop}
              alt={t("landing.screenshot")}
              width={1280}
              height={800}
            />
          </picture>
        </section>
        <section className={styles.features} aria-labelledby="features">
          <h2 id="features" className={styles.sectionTitle}>
            {t("landing.features.title")}
          </h2>
          {features.map(({ key, visual: Visual }) => (
            <article key={key} className={styles.feature}>
              <div className={styles.featureText}>
                <h3 className={styles.featureTitle}>{t(`landing.features.${key}.title`)}</h3>
                <p className={styles.featureDescription}>
                  {t(`landing.features.${key}.description`)}
                </p>
              </div>
              <div className={styles.visual} aria-hidden inert>
                <Visual />
              </div>
            </article>
          ))}
        </section>
        <section className={styles.closing}>
          <h2 className={styles.sectionTitle}>{t("landing.closing.title")}</h2>
          <p className={styles.lead}>{t("landing.closing.description")}</p>
          <DemoButton />
        </section>
      </main>
      <Footer className={styles.footer} />
    </div>
  );
}

function DemoButton() {
  const { t } = useTranslation();
  const [hasFailed, setHasFailed] = useState(false);

  async function startDemo() {
    setHasFailed(false);
    try {
      window.location.assign(await createDemoLoginUrl());
    } catch {
      setHasFailed(true);
    }
  }

  return (
    <>
      <Button onClick={() => void startDemo()}>
        <IconArrowRight size={20} stroke={2.4} aria-hidden />
        {t("landing.startDemo")}
      </Button>
      {hasFailed && <ErrorMessage>{t("landing.demoError")}</ErrorMessage>}
    </>
  );
}
