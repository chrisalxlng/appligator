import { Input } from "@base-ui/react/input";
import { useFieldContext } from "./Field.tsx";
import styles from "./control.module.css";

export type TextInputProps = Omit<Input.Props, "className">;

export function TextInput(props: TextInputProps) {
  const field = useFieldContext();

  return (
    <Input className={styles.singleLine} aria-required={field?.required || undefined} {...props} />
  );
}
