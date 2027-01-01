import { jobLimits } from "@appligator/shared";
import { Field, Fieldset, IconButton, TextInput, useFocusFirstError } from "@appligator/ui";
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { useRef, useState, type FormEvent, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { FormDrawer } from "../forms/FormDrawer.tsx";
import { useUnsavedChanges } from "../forms/useUnsavedChanges.ts";
import { SubmitButton } from "../shortcuts/SubmitButton.tsx";
import a11y from "../styles/visuallyHidden.module.css";
import formStyles from "./form.module.css";
import styles from "./list.module.css";

type TextListKind = "location" | "bonus" | "benefit";

interface TextListProps {
  kind: TextListKind;
  legend: string;
  items: string[];
  onChange: (items: string[]) => void;
}

export function TextList({ kind, legend, items, onChange }: TextListProps) {
  const { t } = useTranslation();
  const [drawer, setDrawer] = useState<{ open: boolean; index: number | null }>({
    open: false,
    index: null,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const editedItem = drawer.index === null ? "" : items[drawer.index];

  function save(item: string) {
    onChange(
      drawer.index === null
        ? [...items, item]
        : items.map((current, index) => (index === drawer.index ? item : current)),
    );
    setDrawer((current) => ({ ...current, open: false }));
  }

  return (
    <Fieldset legend={legend}>
      {items.length > 0 && (
        <ul className={styles.list}>
          {items.map((item, index) => (
            <li key={`${index}-${item}`} className={styles.item}>
              <button
                type="button"
                className={styles.itemButton}
                onClick={() => setDrawer({ open: true, index })}
              >
                {item}
                <span className={a11y.visuallyHidden}>{t("common.editHint")}</span>
              </button>
              <IconButton
                variant="surface"
                className={styles.itemAction}
                label={t(`textList.${kind}.remove`, { item })}
                onClick={() => onChange(items.filter((_, current) => current !== index))}
              >
                <IconTrash size={20} stroke={2} aria-hidden />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
      {items.length < jobLimits.listItems && (
        <button
          type="button"
          className={styles.addButton}
          aria-label={t(`textList.${kind}.addTitle`)}
          onClick={() => setDrawer({ open: true, index: null })}
        >
          <IconPlus size={20} stroke={2.4} aria-hidden />
          {t("textList.add")}
        </button>
      )}
      <FormDrawer
        title={t(
          drawer.index === null ? `textList.${kind}.addTitle` : `textList.${kind}.editTitle`,
        )}
        open={drawer.open}
        onOpenChange={(open) => setDrawer((current) => ({ ...current, open }))}
        initialFocus={inputRef}
      >
        <TextForm
          kind={kind}
          inputRef={inputRef}
          initialValue={editedItem ?? ""}
          isEditing={drawer.index !== null}
          onSave={save}
        />
      </FormDrawer>
    </Fieldset>
  );
}

type TextError = "required" | "tooLong";

function textError(text: string): TextError | undefined {
  if (!text) return "required";
  return text.length > jobLimits.textLength ? "tooLong" : undefined;
}

interface TextFormProps {
  kind: TextListKind;
  inputRef: RefObject<HTMLInputElement | null>;
  initialValue: string;
  isEditing: boolean;
  onSave: (text: string) => void;
}

function TextForm({ kind, inputRef, initialValue, isEditing, onSave }: TextFormProps) {
  const { t } = useTranslation();
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<TextError>();
  const formRef = useFocusFirstError({ error });
  useUnsavedChanges(value);

  function submit(event: FormEvent) {
    event.preventDefault();
    const text = value.trim();
    const invalid = textError(text);
    if (invalid) setError(invalid);
    else onSave(text);
  }

  return (
    <form ref={formRef} className={formStyles.form} onSubmit={submit} noValidate>
      <Field
        required
        label={t(`textList.${kind}.label`)}
        error={error && t(`textList.${kind}.${error}`)}
      >
        <TextInput ref={inputRef} value={value} onValueChange={setValue} />
      </Field>
      <SubmitButton icon={isEditing ? IconPencil : IconPlus}>
        {t(isEditing ? "textList.update" : "textList.add")}
      </SubmitButton>
    </form>
  );
}
