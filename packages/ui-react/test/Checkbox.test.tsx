import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Checkbox } from "../src/Checkbox";
afterEach(cleanup);
it("exposes the native form value, label and validation description", () => {
  render(
    <form aria-label="Sharing">
      <Checkbox
        label="Share document"
        name="shared"
        value="true"
        defaultChecked
        help="Only for the customer"
        error="Review sharing"
      />
    </form>,
  );
  const input = screen.getByRole("checkbox", {
    name: "Share document",
  }) as HTMLInputElement;
  expect(input.checked).toBe(true);
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toContain("-help");
  expect(new FormData(input.form ?? undefined).get("shared")).toBe("true");
  fireEvent.click(input);
  expect(new FormData(input.form ?? undefined).has("shared")).toBe(false);
});
it("disabled selection cannot trigger a change", () => {
  const onChange = vi.fn();
  render(<Checkbox label="Share photo" disabled onChange={onChange} />);
  (screen.getByRole("checkbox") as HTMLInputElement).click();
  expect(onChange).not.toHaveBeenCalled();
});
