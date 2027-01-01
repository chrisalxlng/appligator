import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { IconX } from "@tabler/icons-react";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { IconButton } from "../button/IconButton.tsx";
import { isSubmitShortcut } from "../shortcut/submitShortcut.ts";
import styles from "./Drawer.module.css";

const ParentPopupContext = createContext<RefObject<HTMLElement | null> | null>(null);

export interface DrawerProps {
  title: string;
  closeLabel: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  initialFocus?: RefObject<HTMLElement | null>;
  finalFocus?: RefObject<HTMLElement | null> | false;
  children: ReactNode;
}

function submitOnShortcut(event: KeyboardEvent<HTMLDivElement>) {
  if (!isSubmitShortcut(event)) return;

  // React bubbles events through portals, so a parent drawer would submit as well.
  event.stopPropagation();
  event.preventDefault();
  event.currentTarget.querySelector<HTMLButtonElement>('form button[type="submit"]')?.click();
}

// React bubbles events through portals, so a form around the drawer would submit as well.
function stopSubmitAtDrawer(event: FormEvent) {
  event.stopPropagation();
}

interface OpeningFocusProps {
  popupRef: RefObject<HTMLElement | null>;
  returnTargetRef: RefObject<Element | null>;
  initialFocus?: RefObject<HTMLElement | null>;
}

// iOS only opens the keyboard for a focus call during the tap, but Base UI focuses a frame later.
// The element to return to has to be remembered before that.
function OpeningFocus({ popupRef, returnTargetRef, initialFocus }: OpeningFocusProps) {
  useLayoutEffect(() => {
    if (!popupRef.current?.contains(document.activeElement)) {
      returnTargetRef.current = document.activeElement;
    }
    initialFocus?.current?.focus({ preventScroll: true });
  }, [popupRef, returnTargetRef, initialFocus]);

  return null;
}

export function Drawer({
  title,
  closeLabel,
  open,
  onOpenChange,
  trigger,
  initialFocus,
  finalFocus,
  children,
}: DrawerProps) {
  const parentPopupRef = useContext(ParentPopupContext);
  const popupRef = useRef<HTMLDivElement>(null);
  const returnTargetRef = useRef<Element | null>(null);

  function focusAfterClose() {
    const returnTarget = returnTargetRef.current;
    if (!returnTarget || returnTarget === document.body) return true;
    if (returnTarget.isConnected) return returnTarget as HTMLElement;
    // Anything outside of a surrounding drawer can't be reached while that is open.
    return parentPopupRef?.current ?? document.querySelector<HTMLElement>("main");
  }

  return (
    <BaseDrawer.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <BaseDrawer.Trigger render={trigger} />}
      <BaseDrawer.VirtualKeyboardProvider>
        <BaseDrawer.Portal>
          {!parentPopupRef && <BaseDrawer.Backdrop className={styles.backdrop} />}
          <BaseDrawer.Viewport className={styles.viewport}>
            <BaseDrawer.Popup
              ref={popupRef}
              initialFocus={initialFocus ?? popupRef}
              finalFocus={finalFocus ?? focusAfterClose}
              className={styles.popup}
              onKeyDown={submitOnShortcut}
              onSubmit={stopSubmitAtDrawer}
            >
              <div className={styles.header}>
                <BaseDrawer.Title className={styles.title}>{title}</BaseDrawer.Title>
                <BaseDrawer.Close
                  className={styles.close}
                  render={
                    <IconButton variant="secondary" size="small" label={closeLabel}>
                      <IconX size={16} stroke={2.4} aria-hidden />
                    </IconButton>
                  }
                />
              </div>
              <BaseDrawer.Content className={styles.content}>
                <ParentPopupContext value={popupRef}>{children}</ParentPopupContext>
              </BaseDrawer.Content>
              <OpeningFocus
                popupRef={popupRef}
                returnTargetRef={returnTargetRef}
                initialFocus={initialFocus}
              />
            </BaseDrawer.Popup>
          </BaseDrawer.Viewport>
        </BaseDrawer.Portal>
      </BaseDrawer.VirtualKeyboardProvider>
    </BaseDrawer.Root>
  );
}
