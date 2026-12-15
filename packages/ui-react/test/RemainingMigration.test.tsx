import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { describe, afterEach, beforeEach, expect, it, vi } from "vitest";
import { CartesianChart } from "../src/CartesianChart";
import { chartScale, curvePath } from "../src/chart-geometry";
import { useState } from "react";
import { Multiselect, Select } from "../src/selectors";
import { SegmentedControl } from "../src/SegmentedControl";
import { FileUpload } from "../src/fields";
beforeEach(() =>
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  ),
);
afterEach(cleanup);

describe("RemainingMigration", () => {
  it("should restore the selected option after cancellation and submits an empty value when cleared", () => {
    function OptionalField() {
      const [value, setValue] = useState("a");
      return (
        <form aria-label="Record">
          <Select
            label="Cliente"
            name="clientId"
            searchMode="inline"
            options={[{ value: "a", label: "Ana" }]}
            value={value}
            onChange={setValue}
            clearable
          />
        </form>
      );
    }
    render(<OptionalField />);
    const field = screen.getByRole<HTMLInputElement>("combobox", {
      name: "Cliente",
    });
    const form = screen.getByRole<HTMLFormElement>("form", { name: "Record" });
    expect(field.value).toBe("Ana");
    fireEvent.change(field, { target: { value: "Outra" } });
    fireEvent.keyDown(field, { key: "Escape" });
    expect(field.value).toBe("Ana");
    expect(new FormData(form).get("clientId")).toBe("a");
    fireEvent.click(field);
    fireEvent.click(screen.getByRole("button", { name: "Limpar Cliente" }));
    expect(field.value).toBe("");
    expect(new FormData(form).get("clientId")).toBe("");
  });

  const data = [
    { id: "a", label: "Primeiro", values: { income: 100, outcome: 25 } },
    { id: "b", label: "Último", values: { income: 200, outcome: 50 } },
  ];
  const series = [
    { key: "income", label: "Entradas", fill: true },
    { key: "outcome", label: "Saídas" },
  ];
  it("should read every series by keyboard, exposes exact values, supports Home/End and Escape", () => {
    render(
      <CartesianChart
        label="History"
        kind="area"
        data={data}
        series={series}
        formatValue={(n) => `Value ${n}`}
      />,
    );
    const slider = screen.getByRole("slider", { name: "History" });
    fireEvent.focus(slider);
    expect(screen.getByRole("tooltip").textContent).toContain("Value 100");
    expect(screen.getByRole("tooltip").textContent).toContain("Value 25");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider.getAttribute("aria-valuenow")).toBe("1");
    expect(slider.getAttribute("aria-valuetext")).toContain("Value 200");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider.getAttribute("aria-valuenow")).toBe("0");
    fireEvent.keyDown(slider, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
  it("should preserve signed bar values and renders zero, single point, empty, loading and invalid states", () => {
    const { rerender } = render(
      <CartesianChart
        label="Signed"
        kind="bar"
        data={[
          { id: "n", label: "Negative", values: { income: -100 } },
          { id: "z", label: "Zero", values: { income: 0 } },
        ]}
        series={[series[0]!]}
      />,
    );
    const bars = [
      ...document.querySelectorAll<SVGRectElement>("rect[data-series]"),
    ];
    expect(bars.map((x) => x.getAttribute("data-value"))).toEqual([
      "-100",
      "0",
    ]);
    expect(Number(bars[0]?.getAttribute("width"))).toBeGreaterThan(0);
    expect(Number(bars[1]?.getAttribute("width"))).toBe(0);
    rerender(
      <CartesianChart
        label="One"
        kind="area"
        data={[data[0]!]}
        series={series}
      />,
    );
    expect(document.querySelector("svg path")?.getAttribute("d")).not.toContain(
      "NaN",
    );
    expect(document.querySelectorAll("svg circle").length).toBe(2);
    rerender(
      <CartesianChart label="Empty" kind="area" data={[]} series={series} />,
    );
    expect(screen.getByText("Nenhum dado para exibir.")).not.toBeNull();
    rerender(
      <CartesianChart
        label="Busy"
        kind="area"
        data={[]}
        series={series}
        loading
      />,
    );
    expect(screen.getByRole("status").getAttribute("aria-busy")).toBe("true");
    rerender(
      <CartesianChart
        label="Invalid"
        kind="area"
        data={[{ id: "x", label: "Bad", values: { income: NaN } }]}
        series={series}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("Revise os dados");
    expect(document.querySelector("svg path[data-series]")).toBeNull();
  });
  it("should bound axes around signed values and keeps curve control points within each interval", () => {
    for (const values of [[0], [123], [0, 234000], [-10, 40], [-10, -2]]) {
      const scale = chartScale(values);
      expect(scale.min).toBeLessThanOrEqual(Math.min(...values));
      expect(scale.max).toBeGreaterThanOrEqual(Math.max(...values));
      expect(scale.max).toBeGreaterThan(scale.min);
    }
    expect(chartScale([-1e308, 1e308]).ticks).toEqual([]);
    const path = curvePath([
      { x: 0, y: 0 },
      { x: 100, y: 100 },
      { x: 200, y: 0 },
    ]);
    const segments = [
      ...path.matchAll(
        /C([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+)/g,
      ),
    ];
    expect(segments).toHaveLength(2);
    for (const segment of segments)
      for (const index of [2, 4, 6]) {
        expect(Number(segment[index])).toBeGreaterThanOrEqual(0);
        expect(Number(segment[index])).toBeLessThanOrEqual(100);
      }
  });
  it("should serialize multiple values natively and honors disabled fieldsets without product hidden inputs", () => {
    const selected = [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ];
    const { rerender } = render(
      <form aria-label="Profiles">
        <Multiselect
          label="Profiles"
          name="profiles"
          value={selected}
          onChange={() => {}}
        />
      </form>,
    );
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(new FormData(form).getAll("profiles")).toEqual(["a", "b"]);
    rerender(
      <form aria-label="Profiles">
        <fieldset disabled>
          <Multiselect
            label="Profiles"
            name="profiles"
            value={selected}
            onChange={() => {}}
          />
        </fieldset>
      </form>,
    );
    expect(new FormData(form).getAll("profiles")).toEqual([]);
  });
  it("should skip disabled segments and expose the active choice", () => {
    const changed = vi.fn();
    render(
      <SegmentedControl
        label="Period"
        value="a"
        onChange={changed}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B", disabled: true },
          { value: "c", label: "C" },
        ]}
      />,
    );
    const first = screen.getByRole("button", { name: "A" });
    expect(first.getAttribute("aria-pressed")).toBe("true");
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(changed).toHaveBeenCalledWith("c");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "C" }),
    );
  });
  it("should retain import capacity for explicitly uncapped files", () => {
    const changed = vi.fn();
    render(
      <FileUpload
        label="JSON"
        accept={[".json"]}
        maxBytes={null}
        onChange={changed}
      />,
    );
    const file = new File(["x".repeat(2 * 1024 * 1024 + 1)], "data.json");
    fireEvent.change(document.querySelector("input[type=file]")!, {
      target: { files: [file] },
    });
    expect(changed).toHaveBeenCalledWith(file);
  });

  it("should keep floating options in their native dialog and Escape closes only the popup", () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    const changed = vi.fn();
    const { container } = render(
      <dialog open aria-label="Parent">
        <Multiselect
          label="Profiles"
          options={[{ id: "a", label: "Profile A" }]}
          value={[]}
          onChange={changed}
        />
      </dialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Profiles/ }));
    const popup = screen.getByRole("dialog", { name: "Profiles", exact: true });
    expect(popup.parentElement).toBe(container.querySelector("dialog"));
    fireEvent.click(screen.getByRole("checkbox", { name: "Profile A" }));
    expect(changed).toHaveBeenCalledWith([{ id: "a", label: "Profile A" }]);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: "Profiles", exact: true }),
    ).toBeNull();
    expect(
      screen.getByRole("dialog", { name: "Parent" }).hasAttribute("open"),
    ).toBe(true);
    vi.unstubAllGlobals();
  });

  it("should pin chart information in a popover on click and closes without losing chart focus", () => {
    const { container } = render(
      <CartesianChart
        label="Payments"
        kind="bar"
        data={[
          {
            id: "pix",
            label: "Pix",
            values: { amount: 12000 },
            details: [{ label: "Fees", value: "Value 200" }],
          },
        ]}
        series={[{ key: "amount", label: "Net" }]}
        formatValue={(n) => `Value ${n}`}
      />,
    );
    const svg = container.querySelector("svg")!;
    svg.getBoundingClientRect = () => ({
      width: 640,
      height: 253,
      left: 0,
      top: 0,
      right: 640,
      bottom: 253,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    fireEvent.click(svg, { clientX: 100, clientY: 50 });
    expect(
      screen.getByRole("dialog", { name: "Payments · Pix" }).textContent,
    ).toContain("Value 12000");
    expect(screen.getByRole("dialog").textContent).toContain("Value 200");
    fireEvent.pointerLeave(container.querySelector(".wl-react-chart")!);
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement?.getAttribute("role")).toBe("slider");
  });
});
