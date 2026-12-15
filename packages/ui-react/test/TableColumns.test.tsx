import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { DataTable } from "../src/DataTable";

function Listing({
  pendingRows = 0,
  page = 1,
}: {
  pendingRows?: number;
  page?: number;
}) {
  const [hidden, onChange] = useState<string[]>([]);
  const cells = [String(page), "Blue", "Ok"];
  return (
    <DataTable
      label="List"
      columnSettings={{ hidden, onChange }}
      pendingRows={pendingRows}
      rows={[{ id: String(page), cells, search: cells }]}
      columns={["Name", "Color", "Status"]}
    />
  );
}
describe("DataTable column settings", () => {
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
  it("should preserve essential columns and keep hidden columns in sync across pages", async () => {
    const { rerender } = render(<Listing />);
    fireEvent.click(screen.getByRole("button", { name: "Colunas" }));
    const color = await screen.findByRole("checkbox", { name: "Color" });
    expect(
      (screen.getByRole("checkbox", { name: "Name" }) as HTMLInputElement)
        .disabled,
    ).toBe(true);
    fireEvent.click(color);
    expect(screen.queryByText("Blue")).toBeNull();
    rerender(<Listing page={2} pendingRows={4} />);
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
    rerender(<Listing page={2} />);
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.queryByText("Blue")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Restaurar colunas" }));
    expect(screen.getByText("Blue")).toBeTruthy();
  });
});
