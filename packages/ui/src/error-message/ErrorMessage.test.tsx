import { render, screen } from "@testing-library/react";
import { expect, test } from "vite-plus/test";
import { ErrorMessage } from "./ErrorMessage.tsx";

test("announces the error", () => {
  render(<ErrorMessage>Could not be saved</ErrorMessage>);

  expect(screen.getByRole("alert")).toHaveTextContent("Could not be saved");
});
