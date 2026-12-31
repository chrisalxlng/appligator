import { Drawer, Popover } from "@appligator/ui";
import type { ReactNode, RefObject } from "react";
import { useTranslation } from "react-i18next";
import { useIsDesktop } from "../shell/useMediaQuery.ts";

interface PickerPopupProps {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
  nextDrawerOpen: boolean;
  children: ReactNode;
}

export function PickerPopup({
  inputRef,
  buttonRef,
  nextDrawerOpen,
  ...popupProps
}: PickerPopupProps) {
  const { t } = useTranslation();
  const isDesktop = useIsDesktop();
  const sharedProps = {
    ...popupProps,
    closeLabel: t("common.close"),
    initialFocus: inputRef,
    // Closing must not take the focus back from the drawer that opens for the selected item.
    finalFocus: nextDrawerOpen ? (false as const) : buttonRef,
  };

  return isDesktop ? <Popover anchor={buttonRef} {...sharedProps} /> : <Drawer {...sharedProps} />;
}
