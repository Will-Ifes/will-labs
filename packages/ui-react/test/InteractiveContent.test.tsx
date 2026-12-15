import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Carousel, ImageFigure } from "../src/content";
import { FloatingPanel } from "../src/FloatingPanel";

describe("Interactive content", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  it("should zoom and rotate the preview without changing the image source", () => {
    render(<ImageFigure src="/foto.png" alt="Veículo" interactive />);
    const img = screen.getByAltText("Veículo");
    const original = img.style.transform;
    fireEvent.click(screen.getByText("Ampliar"));
    fireEvent.click(screen.getByText("Girar"));
    expect(img.style.transform).toContain("scale(1.5)");
    expect(img.style.transform).toContain("rotate(90deg)");
    fireEvent.click(screen.getByText("Restaurar"));
    expect(img.style.transform).toBe(original);
    expect(img.getAttribute("src")).toBe("/foto.png");
  });
  it("should preserve interactive card actions on a simple click", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const open = vi.fn();
    render(
      <Carousel
        title="Guia"
        items={[
          {
            id: "a",
            title: "Início",
            text: "Ajuda",
            action: <button onClick={open}>Abrir</button>,
          },
          { id: "b", title: "Fim", text: "Saída" },
        ]}
      />,
    );
    fireEvent.click(screen.getByText("Abrir"));
    expect(open).toHaveBeenCalledTimes(1);
    const track = screen.getByRole("region", { name: "Guia, faixa de cards" });
    const last = track.children[1];
    if (!last) throw Error("Missing card");
    const scroll = vi.fn();
    Object.defineProperty(last, "scrollIntoView", { value: scroll });
    fireEvent.keyDown(track, { key: "ArrowRight" });
    expect(scroll).toHaveBeenCalledWith({
      behavior: "instant",
      block: "nearest",
      inline: "start",
    });
    Object.defineProperty(track, "hasPointerCapture", { value: () => false });
    fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientX: 130 });
    fireEvent.pointerCancel(track, { pointerId: 1 });
    fireEvent.pointerMove(track, { buttons: 1, pointerId: 1, clientX: 10 });
    expect(track.scrollLeft).toBe(0);
    expect(
      screen.getByRole("region", { name: "Guia, faixa de cards" }).tabIndex,
    ).toBe(0);
  });
  it("should clamp keyboard movement to the viewport and handle Escape", () => {
    const close = vi.fn();
    const { unmount } = render(
      <FloatingPanel id="test-panel" title="Ajuda" onClose={close}>
        Conteúdo
      </FloatingPanel>,
    );
    const box = screen.getByRole("dialog");
    const handle = screen.getByLabelText("Mover painel com as setas");
    vi.spyOn(box, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 250, 200),
    );
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    expect(box.style.left).toBe(window.innerWidth - 250 + "px");
    expect(box.style.top).toBe(window.innerHeight - 216 + "px");
    fireEvent.keyDown(handle, { key: "Escape" });
    expect(close).toHaveBeenCalledTimes(1);
    unmount();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
