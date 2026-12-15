import { act, cleanup, render } from "@testing-library/react";
import { describe, afterEach, beforeEach, expect, it, vi } from "vitest";
import { RotatingText } from "../src/RotatingText";
let reduced = false;
beforeEach(() => {
  reduced = false;
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", undefined);
  vi.stubGlobal("matchMedia", () => ({
    matches: reduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const step = async (ms: number) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};
describe("RotatingText", () => {
  it("should type, hold, erase and advance while keeping accessible copy stable", async () => {
    const { container, unmount } = render(
      <RotatingText
        items={["A", "B"]}
        typingMs={20}
        deletingMs={20}
        holdMs={50}
        pauseMs={30}
      />,
    );
    const visible = () =>
      container.querySelector(".wl-react-rotating-text-visual")?.textContent;
    expect(visible()).toBe("");
    await step(20);
    expect(visible()).toBe("A");
    await step(50);
    await step(20);
    expect(visible()).toBe("");
    await step(30);
    await step(20);
    expect(visible()).toBe("B");
    expect(container.querySelector(".ui-visually-hidden")?.textContent).toBe(
      "A. B",
    );
    expect(container.querySelector("[aria-live]")).toBeNull();
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
  it("should use a complete static phrase with no timer when motion is reduced", async () => {
    reduced = true;
    const { container } = render(
      <RotatingText items={["Revisão", "Freios"]} />,
    );
    expect(
      container.querySelector(".wl-react-rotating-text-visual")?.textContent,
    ).toBe("Revisão");
    await step(10000);
    expect(vi.getTimerCount()).toBe(0);
  });
  it("should not schedule a timer for empty content", () => {
    const { container } = render(<RotatingText items={[]} />);
    expect(container.textContent).toBe("");
    expect(vi.getTimerCount()).toBe(0);
  });
});
