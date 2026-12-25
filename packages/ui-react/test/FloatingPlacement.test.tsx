import { cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FloatingLayer } from "../src/floating";

const PANEL = { width: 360, height: 400 };
let anchorTop = 0;

function Example({ minWidth }: { minWidth: boolean }) {
  const anchor = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={anchor}>Campo</button>
      <FloatingLayer
        open
        anchorRef={anchor}
        onClose={() => {}}
        minWidth={minWidth}
      >
        Opções
      </FloatingLayer>
    </>
  );
}
const placement = () =>
  document.querySelector(".wl-floating")!.getAttribute("data-placement");

describe("FloatingPlacement", () => {
  beforeEach(() => {
    vi.stubGlobal("innerWidth", 1280);
    vi.stubGlobal("innerHeight", 720);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
      function (this: Element) {
        return this.classList.contains("wl-floating")
          ? new DOMRect(0, 0, PANEL.width, PANEL.height)
          : new DOMRect(300, anchorTop, 440, 44);
      },
    );
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("should keep a field list below the field when there is comfortable room", () => {
    anchorTop = 340;
    render(<Example minWidth />);
    expect(placement()).toBe("bottom");
  });

  it("should open a field list above when the room below is short", () => {
    anchorTop = 460;
    render(<Example minWidth />);
    expect(placement()).toBe("top");
  });

  it("should use the side only when there is almost no vertical room", () => {
    vi.stubGlobal("innerHeight", 300);
    anchorTop = 128;
    render(<Example minWidth />);
    expect(placement()).toBe("right");
  });

  it("should keep the side fallback for layers that are not field lists", () => {
    anchorTop = 340;
    render(<Example minWidth={false} />);
    expect(placement()).toBe("right");
  });
});
