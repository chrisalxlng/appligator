import { demoLimits } from "@appligator/shared";
import { Button, Drawer } from "@appligator/ui";
import { IconArrowRight, IconLock, IconPencil, IconStack2, type Icon } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import type { Translations } from "../i18n/en.ts";
import styles from "./DemoDrawer.module.css";

const points: { key: keyof Translations["demo"]["points"]; icon: Icon }[] = [
  { key: "ownData", icon: IconPencil },
  { key: "restrictions", icon: IconLock },
  { key: "limits", icon: IconStack2 },
];

interface DemoDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DemoDrawer({ open, onOpenChange }: DemoDrawerProps) {
  const { t } = useTranslation();
  const { jobs, activities, phases } = demoLimits;

  return (
    <Drawer
      title={t("demo.title")}
      closeLabel={t("common.close")}
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className={styles.content}>
        <p>{t("demo.introduction")}</p>
        <ul className={styles.points}>
          {points.map(({ key, icon: PointIcon }) => (
            <li key={key} className={styles.point}>
              <span className={styles.icon}>
                <PointIcon size={20} stroke={2} aria-hidden />
              </span>
              <div className={styles.text}>
                <p className={styles.title}>{t(`demo.points.${key}.title`)}</p>
                <p className={styles.description}>
                  {t(`demo.points.${key}.description`, { jobs, activities, phases })}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <Button onClick={() => onOpenChange(false)}>
          <IconArrowRight size={20} stroke={2.4} aria-hidden />
          {t("demo.start")}
        </Button>
      </div>
    </Drawer>
  );
}
