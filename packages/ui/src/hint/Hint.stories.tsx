import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconAlertTriangle, IconCalendarEvent, IconSparkles, IconX } from "@tabler/icons-react";
import { Button } from "../button/Button.tsx";
import { IconButton } from "../button/IconButton.tsx";
import { Hint } from "./Hint.tsx";

const meta = {
  title: "Components/Hint",
  component: Hint,
  args: {
    tone: "highlight",
    icon: <IconSparkles size={20} stroke={2} aria-hidden />,
    title: "AI suggestion",
    description: "“Interview scheduled” at Lead Developer Frontend",
    action: <Button variant="highlightSecondary">Accept suggestion</Button>,
  },
} satisfies Meta<typeof Hint>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Highlight: Story = {};

export const Info: Story = {
  args: {
    tone: "info",
    icon: <IconCalendarEvent size={20} stroke={2} aria-hidden />,
    title: "Upcoming interview",
    description: "Your interview takes place on January 5, 2027.",
    action: <Button variant="infoSecondary">Open appointment</Button>,
  },
};

export const Destructive: Story = {
  args: {
    tone: "destructive",
    icon: <IconAlertTriangle size={20} stroke={2} aria-hidden />,
    title: "AI could not analyze the job ad",
    description: "Something went wrong. Please try again.",
    action: <Button variant="destructiveSecondary">Try again</Button>,
    dismissButton: (
      <IconButton variant="destructiveSecondary" size="small" label="Dismiss">
        <IconX size={16} stroke={2.4} aria-hidden />
      </IconButton>
    ),
  },
};

export const TitleOnly: Story = {
  args: { title: "2 values from activities differ from the details", description: undefined },
};
