import { render, screen } from "@testing-library/react";
import { expect, test } from "vite-plus/test";
import { Button } from "../button/Button.tsx";
import { Hint } from "./Hint.tsx";

test("shows title, description, action and dismiss button", () => {
  render(
    <Hint
      tone="highlight"
      icon={<svg aria-hidden />}
      title="AI suggestion"
      description="Interview scheduled"
      action={<Button>Accept</Button>}
      dismissButton={<Button>Dismiss</Button>}
    />,
  );

  expect(screen.getByText("AI suggestion")).toBeInTheDocument();
  expect(screen.getByText("Interview scheduled")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Accept" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
  expect(screen.queryByRole("region")).toBeNull();
});

test("is a region named by its heading with a heading level", () => {
  render(<Hint tone="info" icon={<svg aria-hidden />} title="Open offer" headingLevel={3} />);

  expect(screen.getByRole("region", { name: "Open offer" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 3, name: "Open offer" })).toBeInTheDocument();
});
