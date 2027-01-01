import { Input } from "@base-ui/react/input";
import { useRef } from "react";
import { ClearableControl, type ClearableProps } from "./ClearableControl.tsx";
import { useFieldContext } from "./Field.tsx";
import styles from "./control.module.css";

export type DateInputProps = {
  value: string;
  onValueChange: (value: string) => void;
  withTime?: boolean;
  "aria-label"?: string;
} & ClearableProps;

export function DateInput(props: DateInputProps) {
  const { value, onValueChange, withTime = false, "aria-label": ariaLabel } = props;
  const field = useFieldContext();
  const inputRef = useRef<HTMLInputElement>(null);

  const input = (
    <Input
      ref={inputRef}
      type={withTime ? "datetime-local" : "date"}
      className={styles.date}
      value={value}
      onValueChange={onValueChange}
      aria-label={ariaLabel}
      aria-required={field?.required || undefined}
    />
  );

  if (!props.clearable) return input;

  return (
    <ClearableControl
      canClear={value !== ""}
      clearLabel={props.clearLabel}
      onClear={() => {
        onValueChange("");
        inputRef.current?.focus();
      }}
    >
      {input}
    </ClearableControl>
  );
}
