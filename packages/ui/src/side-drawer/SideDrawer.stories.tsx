import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/Button.tsx";
import { SideDrawer } from "./SideDrawer.tsx";

const meta = {
  title: "Components/SideDrawer",
  component: SideDrawer,
  args: {
    title: "Menu",
    closeLabel: "Close",
    open: false,
    onOpenChange: () => {},
    children: "Content",
  },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open menu</Button>
        <SideDrawer {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
} satisfies Meta<typeof SideDrawer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
