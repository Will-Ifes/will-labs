import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Multiselect } from "../src";

let intersect: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
beforeEach(() => {
  intersect = undefined;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: NonNullable<typeof intersect>) {
        intersect = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Multiselect loading", () => {
  it.each([
    { name: "the end becomes visible", batch: [false, true], calls: 2 },
    { name: "the end leaves the view", batch: [true, false], calls: 1 },
  ])(
    "should follow the latest notice when $name in one batch",
    async ({ batch, calls }) => {
      const loadOptions = vi.fn(
        async ({ cursor }: { cursor: string | null }) =>
          cursor
            ? { items: [{ id: "2", label: "Bruno" }], nextCursor: null }
            : { items: [{ id: "1", label: "Ana" }], nextCursor: "1" },
      );
      render(
        <Multiselect
          label="Pessoas"
          value={[]}
          onChange={() => {}}
          loadOptions={loadOptions}
        />,
      );
      fireEvent.click(screen.getByRole("combobox", { name: "Pessoas" }));
      await screen.findByRole("checkbox", { name: "Ana" });
      await waitFor(() => expect(intersect).toBeDefined());
      await act(async () =>
        intersect!(batch.map((isIntersecting) => ({ isIntersecting }))),
      );
      expect(loadOptions).toHaveBeenCalledTimes(calls);
      expect(screen.queryAllByRole("checkbox", { name: "Bruno" })).toHaveLength(
        calls - 1,
      );
    },
  );
});
