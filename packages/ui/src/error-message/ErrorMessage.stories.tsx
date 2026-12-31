import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorMessage } from "./ErrorMessage.tsx";

const meta = {
  title: "Components/ErrorMessage",
  component: ErrorMessage,
  args: { children: "The change could not be saved. Please try again." },
} satisfies Meta<typeof ErrorMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = {};

export const Small: Story = { args: { size: "small" } };
