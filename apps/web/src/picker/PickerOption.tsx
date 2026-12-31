import styles from "./picker.module.css";

export function PickerOption({ title, meta }: { title: string; meta: string }) {
  return (
    <>
      <span className={styles.title}>{title}</span>
      <span className={styles.meta}>{meta}</span>
    </>
  );
}
