import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SelectControl } from "../src";
import { Select } from "../src/selectors";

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

describe("Select with search", () => {
  it("should explain a missing required choice like the plain list does", async () => {
    render(
      <form>
        <Select
          label="Veículo"
          name="vehicle"
          value=""
          onChange={() => undefined}
          searchMode="inline"
          required
          help="Placa ou modelo."
          options={[{ value: "1", label: "Civic" }]}
        />
        <input aria-label="Motivo" required />
        <button type="submit">Salvar</button>
      </form>,
    );
    const field = screen.getByRole("combobox", { name: /Veículo/ });
    const later: boolean[] = [];
    screen
      .getByLabelText("Motivo")
      .addEventListener("invalid", (event) =>
        later.push(event.defaultPrevented),
      );
    expect(screen.getByText("Placa ou modelo.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    const message = screen.getByRole("alert");
    expect(message.textContent).toBe("Selecione uma opção da lista.");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toBe(message.id);
    expect(document.activeElement).toBe(field);
    expect(later).toEqual([true]);
    expect(screen.queryByRole("option")).toBeNull();
  });
});

describe("SelectControl label", () => {
  const list = (props: Partial<ComponentProps<typeof SelectControl>>) =>
    render(
      <SelectControl name="vehicle" {...props}>
        <option value="">Selecione</option>
        <option value="1">Civic</option>
      </SelectControl>,
    ).container;

  it("should show the label, the required mark and the help of the field", () => {
    const root = list({
      label: "Veículo",
      showRequired: true,
      help: "Placa ou modelo.",
    });
    expect(
      root.querySelector("[data-labelled] .ui-field-label"),
    ).toHaveProperty("textContent", "Veículo *");
    const trigger = screen.getByRole("button", { name: "Veículo Selecione" });
    const help = document.getElementById(
      trigger.getAttribute("aria-describedby")!,
    );
    expect(help?.textContent).toBe("Placa ou modelo.");
  });

  it("should replace the help with the error received from the form", () => {
    list({ label: "Veículo", help: "Placa ou modelo.", error: "Já agendado." });
    expect(screen.getByRole("alert").textContent).toBe("Já agendado.");
    expect(screen.queryByText("Placa ou modelo.")).toBeNull();
    expect(
      screen
        .getByRole("button", { name: /Veículo/ })
        .getAttribute("aria-invalid"),
    ).toBe("true");
  });

  it("should keep naming the list without a visible label", () => {
    const root = list({ "aria-label": "Situação" });
    expect(root.querySelector("[data-labelled]")).toBeNull();
    expect(screen.getByRole("button", { name: /Situação/ })).toBeTruthy();
  });

  it("should reach the options by keyboard when nothing is chosen yet", async () => {
    const changed = vi.fn();
    render(
      <Select
        label="Aba"
        value=""
        options={[
          { value: "a", label: "Primeira" },
          { value: "b", label: "Segunda" },
        ]}
        onChange={changed}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Aba/ }));
    const [first, second] = await screen.findAllByRole("option");
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(second);
    fireEvent.keyDown(second!, { key: "Enter" });
    expect(changed).toHaveBeenCalledWith("b");
  });
});
