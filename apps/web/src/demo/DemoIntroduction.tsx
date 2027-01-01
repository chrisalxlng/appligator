import { useState } from "react";
import { useAuth } from "../auth/useAuth.ts";
import { createSafeStorage } from "../storage/safeStorage.ts";
import { DemoDrawer } from "./DemoDrawer.tsx";

const storage = createSafeStorage(() => localStorage);
const introducedKey = "appligator.demoIntroduced";

/** Explains the demo mode once, before the visitor starts exploring. */
export function DemoIntroduction() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(() => storage.read(introducedKey) !== "true");

  function setOpen(open: boolean) {
    setIsOpen(open);
    if (!open) storage.write(introducedKey, "true");
  }

  return user.isDemo && <DemoDrawer open={isOpen} onOpenChange={setOpen} />;
}
