import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { describe, afterEach, beforeEach, expect, it, vi } from "vitest";
import { CinematicMedia } from "../src/CinematicMedia";
import { ExperienceLayout } from "../src/ExperienceLayout";
let intersect: (entries: { isIntersecting: boolean }[]) => void;
let reduced = false;
beforeEach(() => {
  reduced = false;
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced") ? reduced : true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof intersect) {
        intersect = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    this.dispatchEvent(new Event("pause"));
  });
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe("CinematicMedia", () => {
  it("should provide the form before requesting the movie and respects explicit pause after visibility changes", async () => {
    const { container } = render(
      <ExperienceLayout
        brand="Marca"
        eyebrow="Oficina"
        title="Continuar"
        description="Acesso"
        visual={
          <CinematicMedia
            poster="/poster.webp"
            src="/movie.webm"
            label="Oficina"
          />
        }
      >
        <h1>Entrar</h1>
      </ExperienceLayout>,
    );
    expect(screen.getByRole("heading", { name: "Entrar" })).toBeTruthy();
    expect(container.querySelector("video")).toBeNull();
    await act(async () => {
      intersect([{ isIntersecting: true }]);
      vi.advanceTimersByTime(1200);
    });
    expect(container.querySelector("video")?.muted).toBe(true);
    fireEvent.click(
      screen.getByRole("button", { name: "Pausar apresentação" }),
    );
    await act(async () => {
      intersect([{ isIntersecting: false }]);
    });
    await act(async () => {
      intersect([{ isIntersecting: true }]);
    });
    expect(
      screen.getByRole("button", { name: "Reproduzir apresentação" }),
    ).toBeTruthy();
  });
  it("should never request motion for reduced motion, even after the delay", () => {
    reduced = true;
    const { container } = render(
      <CinematicMedia
        poster="/poster.webp"
        src="/movie.webm"
        label="Oficina"
      />,
    );
    act(() => {
      intersect([{ isIntersecting: true }]);
      vi.advanceTimersByTime(5000);
    });
    expect(container.querySelector("video")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("figcaption")).toBeNull();
  });
  it("should support looping decorative playback without exposing pause or replay controls", async () => {
    const { container } = render(
      <CinematicMedia
        poster="/poster.webp"
        src="/movie.webm"
        label="Oficina"
        loop
        controls={false}
      />,
    );
    await act(async () => {
      intersect([{ isIntersecting: true }]);
      vi.advanceTimersByTime(1200);
    });
    const movie = container.querySelector("video")!;
    expect(movie.loop).toBe(true);
    expect(movie.controls).toBe(false);
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.ended(movie);
    expect(container.querySelector("figure")?.getAttribute("data-state")).toBe(
      "playing",
    );
    await act(async () => {
      intersect([{ isIntersecting: false }]);
    });
    expect(container.querySelector("figure")?.getAttribute("data-state")).toBe(
      "poster",
    );
  });
  it("should pause when the tab is hidden and resumes only when visible", async () => {
    const { container } = render(
      <CinematicMedia
        poster="/poster.webp"
        src="/movie.webm"
        label="Oficina"
      />,
    );
    await act(async () => {
      intersect([{ isIntersecting: true }]);
      vi.advanceTimersByTime(1200);
    });
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    fireEvent(document, new Event("visibilitychange"));
    expect(
      screen.getByRole("button", { name: "Reproduzir apresentação" }),
    ).toBeTruthy();
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    await act(async () => {
      fireEvent(document, new Event("visibilitychange"));
    });
    expect(container.querySelector("video")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Pausar apresentação" }),
    ).toBeTruthy();
  });
  it("should preserve the poster on media failure and releases the decoder on unmount", async () => {
    const failed = vi.fn();
    const { container, unmount } = render(
      <CinematicMedia
        poster="/poster.webp"
        fallbackPoster="/poster.jpg"
        src="/movie.webm"
        label="Oficina"
        onFailure={failed}
      />,
    );
    await act(async () => {
      intersect([{ isIntersecting: true }]);
      vi.advanceTimersByTime(1200);
    });
    const movie = container.querySelector("video")!;
    fireEvent.error(movie);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "/poster.webp",
    );
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "/poster.jpg",
    );
    expect(failed).toHaveBeenCalledTimes(2);
    unmount();
    expect(movie.getAttribute("src")).toBeNull();
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalled();
  });
});
