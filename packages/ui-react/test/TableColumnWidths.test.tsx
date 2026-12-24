import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DataTable } from "../src";

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function shares(columns: string[], cell = "x") {
  const { container } = render(
    <DataTable
      label="Itens"
      columns={columns}
      rows={[{ id: "1", cells: columns.map(() => cell), search: [] }]}
    />,
  );
  const widths = [...container.querySelectorAll("col[style]")].map((column) =>
    Number.parseFloat((column as HTMLElement).style.width),
  );
  cleanup();
  return widths;
}

describe("DataTable column widths", () => {
  it("should give long titles more room and fill the table", () => {
    const [short, long, other] = shares(["Qtd.", "Venda unitária", "Total"]);
    expect(long).toBeGreaterThan(short!);
    expect(other).toBe(short);
    expect(short! + long! + other!).toBeCloseTo(100);
  });

  it("should limit very long titles", () => {
    const [, long, longer] = shares([
      "Qtd.",
      "Responsáveis e rateio do serviço",
      "Responsáveis e rateio do serviço executado na oficina",
    ]);
    expect(longer).toBe(long);
  });

  it("should not depend on the content of the rows", () => {
    const columns = ["Peça", "Situação"];
    expect(shares(columns, "a".repeat(80))).toEqual(shares(columns));
  });
});
