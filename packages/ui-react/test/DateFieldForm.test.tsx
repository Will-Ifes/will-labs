import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { describe, afterEach, expect, it } from "vitest";
import { useState } from "react";
import { DateField } from "../src/fields";
afterEach(cleanup);
function Example({ disabled = false }: { disabled?: boolean }) {
  const [value, setValue] = useState("");
  return (
    <form aria-label="Appointment">
      <DateField
        label="Data desejada"
        name="appointmentDate"
        required
        disabled={disabled}
        value={value}
        onChange={setValue}
        min="2026-01-01"
        max="2027-12-31"
      />
    </form>
  );
}
describe("DateFieldForm", () => {
  it("should submit an ISO date without a timezone and enforces required/invalid/cleared values", () => {
    render(<Example />);
    const input = screen.getByRole("textbox", {
      name: /^Data desejada/,
    }) as HTMLInputElement;
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    fireEvent.change(input, { target: { value: "08/12/2026" } });
    fireEvent.blur(input);
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get("appointmentDate")).toBe("2026-12-08");
    fireEvent.change(input, { target: { value: "31/02/2026" } });
    fireEvent.blur(input);
    expect(form.checkValidity()).toBe(false);
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);
    expect(new FormData(form).get("appointmentDate")).toBe("");
    expect(form.checkValidity()).toBe(false);
  });
  it("should tell an unfinished date from one outside the accepted period", () => {
    render(<Example />);
    const input = screen.getByRole("textbox", {
      name: /^Data desejada/,
    }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "01/01/20" } });
    expect(input.validationMessage).toBe(
      "Informe uma data válida no formato dd/mm/aaaa.",
    );
    fireEvent.change(input, { target: { value: "01/01/2020" } });
    expect(input.validationMessage).toBe(
      "Informe uma data válida entre 01/01/2026 e 31/12/2027.",
    );
  });
  it("should not submit disabled dates or open their calendar", () => {
    render(<Example disabled />);
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(new FormData(form).has("appointmentDate")).toBe(false);
    expect(
      (
        screen.getByRole("button", {
          name: "Abrir calendário de Data desejada",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    expect(form.checkValidity()).toBe(true);
  });
});
