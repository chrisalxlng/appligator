import styles from "./OptionFilter.module.css";

interface OptionFilterProps<Value> {
  label: string;
  options: { value: Value; label: string; count: number | undefined }[];
  selected: Value;
  onSelect: (value: Value) => void;
}

export function OptionFilter<Value extends string | null>({
  label,
  options,
  selected,
  onSelect,
}: OptionFilterProps<Value>) {
  return (
    <fieldset aria-label={label} className={styles.filter}>
      {options.map(({ value, count, label }) => (
        <button
          key={value ?? "all"}
          type="button"
          className={styles.option}
          aria-pressed={value === selected}
          onClick={() => onSelect(value)}
        >
          <span className={styles.count}>{count}</span> {label}
        </button>
      ))}
    </fieldset>
  );
}
