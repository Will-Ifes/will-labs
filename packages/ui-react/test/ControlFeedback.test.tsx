import { act } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { Select, Multiselect, SEARCH_DEBOUNCE_MS } from "../src/selectors";
import { Button } from "../src/Button";
import { IconButton } from "../src/IconButton";
import { TextField } from "../src/TextField";
import { Toast } from "../src/feedback";
import { Banner } from "../src/Banner";

describe("shared controls", () => {
  beforeEach(() =>
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    ),
  );
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("should keep a stable button label and block duplicate submissions", () => {
    const submit = vi.fn();
    render(
      <Button loading onClick={submit}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    fireEvent.click(button);
    expect(submit).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.querySelector(".wl-react-button-spinner")).toBeTruthy();
  });
  it("should use the icon layout for icon-only actions", () => {
    render(<IconButton aria-label="Close" />);
    expect(
      screen.getByRole("button").getAttribute("data-wl-button-layout"),
    ).toBe("icon");
  });
  it("should expose clear and return focus to the text field", () => {
    const onClear = vi.fn();
    render(
      <TextField
        label="Name"
        clearable
        onClear={onClear}
        value="User"
        onChange={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Limpar Name" }));
    expect(onClear).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(screen.getByRole("textbox"));
  });
  it("should allow clearing an unsearchable list without opening it", () => {
    const change = vi.fn();
    render(
      <Select
        label="Category"
        value="C"
        options={[{ value: "C", label: "Customer" }]}
        onChange={change}
        searchable={false}
        clearable
      />,
    );
    expect(screen.queryByRole("combobox")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Limpar Category" }));
    expect(change).toHaveBeenCalledWith("");
    expect(screen.queryByRole("listbox")).toBeNull();
  });
  it("should search inline and clear all selected tags", () => {
    const change = vi.fn();
    const options = [
      { id: "a", label: "Anna" },
      { id: "b", label: "Bob" },
    ];
    render(
      <Multiselect
        label="Names"
        options={options}
        value={options}
        onChange={change}
        searchable
        clearable
        display="tags"
      />,
    );
    const input = screen.getByRole("combobox", { name: "Names" });
    fireEvent.change(input, { target: { value: "Bo" } });
    const panel = within(screen.getByRole("dialog"));
    expect(panel.queryByRole("searchbox")).toBeNull();
    expect(panel.getAllByRole("checkbox")).toHaveLength(1);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Limpar Names" }));
    expect(change).toHaveBeenCalledWith([]);
  });
  it("should debounce inline requests and ignore changes during composition", async () => {
    vi.useFakeTimers();
    const loadOptions = vi.fn(async () => [{ value: "A", label: "Alice" }]);
    render(
      <Select
        label="User"
        value=""
        loadOptions={loadOptions}
        onChange={() => {}}
      />,
    );
    const input = screen.getByRole("combobox");
    fireEvent.input(input, { target: { value: "A" }, isComposing: true });
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS);
    expect(loadOptions).not.toHaveBeenCalled();
    fireEvent.compositionEnd(input);
    fireEvent.change(input, { target: { value: "Al" } });
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS - 1);
    expect(loadOptions).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(loadOptions).toHaveBeenCalledOnce();
    expect(screen.getByRole("option").textContent).toBe("Alice");
  });
  it("should include a dismiss action inside the banner and a semantic icon in the toast", () => {
    const onClose = vi.fn();
    render(
      <>
        <Banner title="Notice" onDismiss={onClose}>
          Body
        </Banner>
        <Toast
          open
          title="Error"
          kind="danger"
          duration={0}
          onClose={onClose}
          message="Failure"
        />
      </>,
    );
    fireEvent.click(within(screen.getByRole("status")).getByRole("button"));
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert").querySelector("svg")).toBeTruthy();
  });
});
