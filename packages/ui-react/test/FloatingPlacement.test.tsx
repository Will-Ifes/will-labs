import { cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FloatingLayer } from "../src/floating";

const PANEL = { width: 360, height: 400 };
let anchorTop = 0;
let anchorWidth = 440;

function Example({
  minWidth = false,
  coversAnchor = false,
}: {
  minWidth?: boolean;
  coversAnchor?: boolean;
}) {
  const anchor = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={anchor}>Campo</button>
      <FloatingLayer
        open
        anchorRef={anchor}
        onClose={() => {}}
        minWidth={minWidth}
        coversAnchor={coversAnchor}
      >
        Opções
      </FloatingLayer>
    </>
  );
}
const layer = () => document.querySelector<HTMLElement>(".wl-floating")!;
const placement = () => layer().getAttribute("data-placement");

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
          : new DOMRect(300, anchorTop, anchorWidth, 44);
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

  it.each([
    [440, true, "440px"],
    [190, true, "320px"],
    [190, false, "1264px"],
  ])(
    "should limit a layer over a %ipx field, field list %s, to %s",
    (width, minWidth, limit) => {
      anchorTop = 40;
      anchorWidth = width;
      render(<Example minWidth={minWidth} />);
      expect(layer().style.maxWidth).toBe(limit);
      anchorWidth = 440;
    },
  );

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

  it("should use the whole viewport over the anchor when no side has room", () => {
    vi.stubGlobal("innerWidth", 390);
    vi.stubGlobal("innerHeight", 600);
    anchorTop = 360;
    render(<Example coversAnchor />);
    expect(layer().style.maxHeight).toBe("584px");
    expect(layer().style.top).toBe("8px");
    expect(layer().hasAttribute("data-cropped")).toBe(false);
  });

  it("should stay beside the anchor when there is room, even if it may cover it", () => {
    anchorTop = 100;
    render(<Example coversAnchor />);
    expect(placement()).toBe("bottom");
    expect(layer().style.top).toBe("152px");
  });

  it("should mark the layer as cropped when the content is taller than the viewport", () => {
    vi.stubGlobal("innerWidth", 320);
    vi.stubGlobal("innerHeight", 300);
    vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(400);
    vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(284);
    anchorTop = 128;
    render(<Example coversAnchor />);
    expect(layer().style.maxHeight).toBe("284px");
    expect(layer().hasAttribute("data-cropped")).toBe(true);
  });
});
