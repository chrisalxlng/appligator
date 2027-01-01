import { Button, Field, TextInput } from "@appligator/ui";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type FormEvent } from "react";
import { beforeEach, expect, test, vi } from "vite-plus/test";
import "../i18n/i18n.ts";
import { FormDrawer } from "./FormDrawer.tsx";
import { useUnsavedChanges } from "./useUnsavedChanges.ts";

const onSave = vi.fn();

beforeEach(() => {
  onSave.mockClear();
});

function NameForm({ onSaved }: { onSaved: () => void }) {
  const [name, setName] = useState("Jane");
  useUnsavedChanges(name);

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave(name);
    onSaved();
  }

  return (
    <form onSubmit={submit}>
      <Field label="Name">
        <TextInput value={name} onValueChange={setName} />
      </Field>
      <Button type="submit">Save</Button>
    </form>
  );
}

function NameDrawer() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit</Button>
      <FormDrawer title="Edit name" open={open} onOpenChange={setOpen}>
        <NameForm onSaved={() => setOpen(false)} />
      </FormDrawer>
    </>
  );
}

async function openDrawer() {
  await userEvent.click(screen.getByRole("button", { name: "Edit" }));
  return screen.findByRole("dialog", { name: "Edit name" });
}

async function changeNameAndEscape() {
  render(<NameDrawer />);
  const drawer = await openDrawer();
  await userEvent.type(within(drawer).getByRole("textbox", { name: "Name" }), " Doe");
  await userEvent.keyboard("{Escape}");
  const dialog = await screen.findByRole("alertdialog", { name: "Discard changes?" });
  await waitFor(() => expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus());
  return dialog;
}

function expectClosed() {
  return waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
}

test("closes right away without changes", async () => {
  render(<NameDrawer />);
  await openDrawer();

  await userEvent.keyboard("{Escape}");

  await expectClosed();
  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
});

test("closes right away when the changes were taken back", async () => {
  render(<NameDrawer />);
  const drawer = await openDrawer();
  await userEvent.type(within(drawer).getByRole("textbox", { name: "Name" }), "t{Backspace}");

  await userEvent.click(within(drawer).getByRole("button", { name: "Close" }));

  await expectClosed();
});

test("keeps the changes when discarding them is cancelled", async () => {
  const dialog = await changeNameAndEscape();

  await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

  await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Jane Doe");
});

test("discards the changes after confirming", async () => {
  const dialog = await changeNameAndEscape();

  await userEvent.click(within(dialog).getByRole("button", { name: "Discard" }));

  await expectClosed();
  const drawer = await openDrawer();
  expect(within(drawer).getByRole("textbox", { name: "Name" })).toHaveValue("Jane");
  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
});

test("discards the changes with the shortcut without submitting them", async () => {
  await changeNameAndEscape();

  await userEvent.keyboard("{Control>}{Enter}{/Control}");

  await expectClosed();
  expect(onSave).not.toHaveBeenCalled();
});

test("closes without asking after saving", async () => {
  render(<NameDrawer />);
  const drawer = await openDrawer();
  await userEvent.type(within(drawer).getByRole("textbox", { name: "Name" }), " Doe");

  await userEvent.click(within(drawer).getByRole("button", { name: "Save" }));

  await expectClosed();
  expect(onSave).toHaveBeenCalledWith("Jane Doe");
  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
});
