import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pagination } from "../src/Pagination";

afterEach(cleanup);

describe("Pagination", () => {
  it.each([
    [0, 10],
    [9, 10],
    [10, 10],
    [14, 20],
    [20, 20],
    [21, 50],
    [50, 50],
    [51, 100],
    [130, 100],
  ])("should limit page sizes for %i records to %i", (count, limit) => {
    const change = vi.fn();
    const { container } = render(
      <Pagination
        count={count}
        page={1}
        pages={Math.ceil(count / 100)}
        pageSize={100}
        onPageChange={vi.fn()}
        onPageSizeChange={change}
      />,
    );
    const select = container.querySelector("select")!;
    expect(select.value).toBe(String(limit));
    expect(Array.from(select.options, (o) => Number(o.value))).toEqual([
      10, 20, 50, 100,
    ]);
    for (const option of Array.from(select.options)) {
      expect(option.disabled).toBe(Number(option.value) > limit);
      if (option.disabled)
        fireEvent.change(select, { target: { value: option.value } });
    }
    expect(change).not.toHaveBeenCalled();
  });

  it("should report the server range and move by a single page", () => {
    const change = vi.fn();
    const { getByText, getByRole } = render(
      <Pagination
        count={23}
        page={3}
        pages={3}
        pageSize={10}
        onPageChange={change}
        onPageSizeChange={vi.fn()}
      />,
    );
    expect(getByText("21–23 de 23 registros")).toBeTruthy();
    expect(getByText("Página 3 de 3")).toBeTruthy();
    fireEvent.click(getByRole("button", { name: "Próxima página" }));
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(getByRole("button", { name: "Página anterior" }));
    expect(change).toHaveBeenCalledWith(2);
  });
});
