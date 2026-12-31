import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test } from "vite-plus/test";
import { SideDrawer } from "./SideDrawer.tsx";

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open menu
      </button>
      <SideDrawer title="Menu" closeLabel="Close" open={open} onOpenChange={setOpen}>
        Content
      </SideDrawer>
    </>
  );
}

test.each([
  ["the close button", () => userEvent.click(screen.getByRole("button", { name: "Close" }))],
  ["Escape", () => userEvent.keyboard("{Escape}")],
])("closes with %s and returns the focus", async (_, close) => {
  render(<Example />);
  await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const drawer = await screen.findByRole("dialog", { name: "Menu" });
  expect(drawer).toHaveTextContent("Content");

  await close();

  await waitFor(() => expect(drawer).not.toBeInTheDocument());
  expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
});
