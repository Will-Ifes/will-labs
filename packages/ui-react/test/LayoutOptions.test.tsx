import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { DataTable } from "../src/DataTable";
import { Skeleton } from "../src/feedback";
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

const rows = [{ id: "a", cells: ["Revisão"], search: ["Revisão"] }];

describe("LayoutOptions", () => {
  it("should fill the free height only when the table asks for it", () => {
    const { container, rerender } = render(
      <DataTable label="Serviços" columns={["Serviço"]} rows={rows} />,
    );
    expect(container.querySelector("[data-fill]")).toBeNull();
    rerender(
      <DataTable label="Serviços" columns={["Serviço"]} rows={rows} fill />,
    );
    expect(
      container
        .querySelector("[data-fill]")
        ?.contains(screen.getByRole("table", { name: "Serviços" })),
    ).toBe(true);
  });

  it("should open the modal at full size only when requested", () => {
    const { rerender } = render(
      <Modal open title="Foto" onClose={() => {}}>
        Imagem
      </Modal>,
    );
    expect(screen.getByRole("dialog").getAttribute("data-size")).toBeNull();
    rerender(
      <Modal open title="Foto" size="full" onClose={() => {}}>
        Imagem
      </Modal>,
    );
    expect(screen.getByRole("dialog").getAttribute("data-size")).toBe("full");
  });

  it("should keep the text skeleton as default and mark the action rows", () => {
    const { container } = render(
      <>
        <Skeleton lines={2} />
        <Skeleton lines={3} variant="actions" />
      </>,
    );
    const actions = container.querySelectorAll('[data-variant="actions"]');
    expect(actions).toHaveLength(1);
    expect(actions[0]!.children).toHaveLength(3);
  });
});
