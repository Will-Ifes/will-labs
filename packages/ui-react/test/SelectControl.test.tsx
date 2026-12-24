import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SelectControl } from "../src";

const submit = vi.fn((event: SubmitEvent) => event.preventDefault());

beforeEach(() => {
  submit.mockClear();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function show(required: boolean) {
  const { container } = render(
    <form>
      <SelectControl aria-label="Veículo" name="vehicle" required={required}>
        <option value="">Selecione</option>
        <option value="1">Civic</option>
      </SelectControl>
      <button type="submit">Salvar</button>
    </form>,
  );
  container.querySelector("form")!.addEventListener("submit", submit);
  return screen.getByRole("button", { name: /Veículo/ });
}

describe("SelectControl validation", () => {
  it("should explain a missing required choice until one is made", () => {
    const trigger = show(true);
    expect(screen.queryByRole("alert")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    const message = screen.getByRole("alert");
    expect(message.textContent).toBe("Selecione uma opção da lista.");
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.getAttribute("aria-describedby")).toBe(message.id);
    expect(document.activeElement).toBe(trigger);
    expect(submit).not.toHaveBeenCalled();

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("option", { name: "Civic" }));
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it("should accept an empty optional choice", () => {
    show(false);
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(submit).toHaveBeenCalledTimes(1);
  });
});
