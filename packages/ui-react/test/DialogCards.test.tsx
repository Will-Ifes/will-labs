import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import { describe, afterEach, beforeAll, expect, it, vi } from "vitest";
import { DataTable } from "../src/DataTable";
import { Modal } from "../src/overlays";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(cleanup);
const rows = [
  { id: "a", cells: ["Revisão", "Aprovada"], search: ["Revisão", "Aprovada"] },
  { id: "b", cells: ["Freios", "Pendente"], search: ["Freios", "Pendente"] },
];
describe("DialogCards", () => {
  it("should use cards inside a desktop modal and preserves filtering and record details", async () => {
    render(
      <Modal open title="Serviços" onClose={() => {}}>
        <DataTable
          label="Itens da ordem"
          columns={["Serviço", "Situação"]}
          rows={rows}
        />
      </Modal>,
    );
    const modal = screen.getByRole("dialog", { name: "Serviços" });
    expect(within(modal).queryByRole("table")).toBeNull();
    expect(within(modal).getAllByRole("article")).toHaveLength(2);
    fireEvent.change(within(modal).getByRole("searchbox"), {
      target: { value: "Freios" },
    });
    await waitFor(() =>
      expect(within(modal).getAllByRole("article")).toHaveLength(1),
    );
    fireEvent.click(
      within(modal).getByRole("button", { name: "Ver detalhes" }),
    );
    expect(
      screen.getByRole("dialog", { name: "Detalhes · Itens da ordem" }),
    ).toBeTruthy();
  });
  it("should retain tabular desktop listings outside a modal", () => {
    render(
      <DataTable
        label="Itens da ordem"
        columns={["Serviço", "Situação"]}
        rows={rows}
      />,
    );
    expect(screen.getByRole("table", { name: "Itens da ordem" })).toBeTruthy();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });
});
