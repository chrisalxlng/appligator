import {
  IconActivity,
  IconBriefcase2,
  IconHome,
  IconInbox,
  IconMail,
  IconSettings,
  type Icon,
} from "@tabler/icons-react";
import type { Translations } from "../i18n/en.ts";
import { useMailAccount } from "../mail/mailQueries.ts";

export interface NavigationItem {
  to:
    | "/app"
    | "/app/jobs"
    | "/app/applications"
    | "/app/activities"
    | "/app/emails"
    | "/app/settings";
  labelKey: Exclude<keyof Translations["navigation"], "label">;
  icon: Icon;
}

const navigationItems: NavigationItem[] = [
  { to: "/app", labelKey: "home", icon: IconHome },
  { to: "/app/jobs", labelKey: "jobs", icon: IconBriefcase2 },
  { to: "/app/applications", labelKey: "applications", icon: IconInbox },
  { to: "/app/activities", labelKey: "activities", icon: IconActivity },
  { to: "/app/emails", labelKey: "emails", icon: IconMail },
  { to: "/app/settings", labelKey: "settings", icon: IconSettings },
];

export function useNavigationItems() {
  const { data: mailAccount } = useMailAccount();
  return navigationItems.filter(({ to }) => to !== "/app/emails" || mailAccount);
}
