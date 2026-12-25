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

  it("should keep the focus when a later field is also missing", async () => {
    render(
      <form>
        <SelectControl aria-label="Ordem" name="order" required>
          <option value="">Selecione</option>
          <option value="1">#1</option>
        </SelectControl>
        <input aria-label="Colaborador" required />
        <button type="submit">Salvar</button>
      </form>,
    );
    const later = screen.getByLabelText("Colaborador");
    const canceled: boolean[] = [];
    later.addEventListener("invalid", (event) =>
      canceled.push(event.defaultPrevented),
    );
    const save = screen.getByRole("button", { name: "Salvar" });

    fireEvent.click(save);
    expect(canceled).toEqual([true]);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /Ordem/ }),
    );

    fireEvent.click(screen.getByRole("button", { name: /Ordem/ }));
    fireEvent.click(screen.getByRole("option", { name: "#1" }));
    await new Promise((resolve) => setTimeout(resolve));
    fireEvent.click(save);
    expect(canceled).toEqual([true, false]);
  });

  it("should leave the focus to an earlier missing field", () => {
    render(
      <form>
        <input aria-label="Nome" required />
        <SelectControl aria-label="Ordem" name="order" required>
          <option value="">Selecione</option>
        </SelectControl>
        <button type="submit">Salvar</button>
      </form>,
    );
    const trigger = screen.getByRole("button", { name: /Ordem/ });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(screen.getByRole("alert").textContent).toBe(
      "Selecione uma opção da lista.",
    );
    expect(document.activeElement).not.toBe(trigger);
  });
});
