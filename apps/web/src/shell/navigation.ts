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
  to: "/" | "/jobs" | "/applications" | "/activities" | "/emails" | "/settings";
  labelKey: Exclude<keyof Translations["navigation"], "label">;
  icon: Icon;
}

const navigationItems: NavigationItem[] = [
  { to: "/", labelKey: "home", icon: IconHome },
  { to: "/jobs", labelKey: "jobs", icon: IconBriefcase2 },
  { to: "/applications", labelKey: "applications", icon: IconInbox },
  { to: "/activities", labelKey: "activities", icon: IconActivity },
  { to: "/emails", labelKey: "emails", icon: IconMail },
  { to: "/settings", labelKey: "settings", icon: IconSettings },
];

export function useNavigationItems() {
  const { data: mailAccount } = useMailAccount();
  return navigationItems.filter(({ to }) => to !== "/emails" || mailAccount);
}
