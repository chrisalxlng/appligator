import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { IconX } from "@tabler/icons-react";
import { useRef, type ReactNode } from "react";
import { IconButton } from "../button/IconButton.tsx";
import styles from "./SideDrawer.module.css";

export interface SideDrawerProps {
  title: string;
  closeLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

/** Slides in from the left edge and shows its title only to assistive technologies. */
export function SideDrawer({ title, closeLabel, open, onOpenChange, children }: SideDrawerProps) {
  const popupRef = useRef<HTMLDivElement>(null);

  return (
    <BaseDrawer.Root open={open} onOpenChange={onOpenChange} swipeDirection="left">
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className={styles.backdrop} />
        <BaseDrawer.Viewport className={styles.viewport}>
          <BaseDrawer.Popup
            ref={popupRef}
            initialFocus={popupRef}
            aria-label={title}
            className={styles.popup}
          >
            <BaseDrawer.Close
              className={styles.close}
              render={
                <IconButton variant="secondary" size="small" label={closeLabel}>
                  <IconX size={16} stroke={2.4} aria-hidden />
                </IconButton>
              }
            />
            <BaseDrawer.Content className={styles.content}>{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  );
}
