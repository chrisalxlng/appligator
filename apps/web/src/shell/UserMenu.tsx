import { Menu, MenuItem } from "@appligator/ui";
import { IconLogout, IconUser } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../auth/useAuth.ts";
import { SidebarButton } from "./SidebarButton.tsx";

export function UserMenu() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  return (
    <Menu
      trigger={
        <SidebarButton
          icon={IconUser}
          label={t("account.openMenu", { name: user.name })}
          title={user.name}
          subtitle={user.email}
        />
      }
    >
      <MenuItem
        icon={<IconLogout size={18} stroke={2} aria-hidden />}
        onClick={() => void logout()}
      >
        {t("account.logout")}
      </MenuItem>
    </Menu>
  );
}
