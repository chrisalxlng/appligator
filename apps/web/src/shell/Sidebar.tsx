import styles from "./Sidebar.module.css";
import { SidebarContent } from "./SidebarContent.tsx";

export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <SidebarContent />
    </aside>
  );
}
