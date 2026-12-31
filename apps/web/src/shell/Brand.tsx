import { LogoMark } from "@appligator/ui";
import styles from "./Brand.module.css";
import { HomeLink } from "./HomeLink.tsx";

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <HomeLink onClick={onClick}>
      <LogoMark />
      <span className={styles.name}>Appligator</span>
    </HomeLink>
  );
}
