import { DemoButton } from "../demo/DemoButton.tsx";
import styles from "./Sidebar.module.css";
import { SidebarContent } from "./SidebarContent.tsx";

export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <SidebarContent headerAction={<DemoButton />} />
    </aside>
  );
}
