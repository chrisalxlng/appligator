import { useEffect, useEffectEvent, useRef } from "react";
import styles from "./EndTrigger.module.css";

/** Belongs at the end of a positioned list and reports when the user gets close to it. */
export function EndTrigger({ onReached }: { onReached: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reach = useEffectEvent(onReached);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) reach();
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={styles.endTrigger} aria-hidden />;
}
