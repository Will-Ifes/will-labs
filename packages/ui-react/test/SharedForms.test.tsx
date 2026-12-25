import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { describe, afterEach, beforeAll, expect, it, vi } from "vitest";
import { TextField } from "../src/TextField";
import { TextareaField } from "../src/TextareaField";
import { Modal } from "../src/overlays";
import { FileUpload } from "../src/fields";
import { SelectControl } from "../src/SelectControl";
import { FormGrid } from "../src/FormGrid";

afterEach(cleanup);
describe("SharedForms", () => {
  it("should keep programmatic native selection and visible label synchronized", () => {
    render(
      <FormGrid>
        <SelectControl name="type" aria-label="Type" defaultValue="service">
          <option value="service">Service</option>
          <option value="goods">Goods</option>
        </SelectControl>
      </FormGrid>,
    );
    const native = document.querySelector("select")!;
    fireEvent.change(native, { target: { value: "goods" } });
    expect(screen.getByRole("button", { name: /Type/ }).textContent).toContain(
      "Goods",
    );
    expect(native.value).toBe("goods");
  });
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
  });

  it("should preserve form constraints, accessible labels and external plus internal descriptions", () => {
    render(
      <form aria-label="Record">
        <span id="context">Context</span>
        <TextField
          label="Search"
          labelHidden
          leadingIcon={<svg />}
          type="search"
          name="q"
          defaultValue="oil"
          aria-describedby="context"
          help="Type a name"
        />
        <TextField
          label="Quantity"
          name="amount"
          type="number"
          required
          min="1"
          max="5"
          step="1"
          defaultValue="0"
          error="Review quantity"
          aria-invalid={false}
        />
        <TextareaField
          label="Reason"
          name="reason"
          defaultValue="Review"
          aria-describedby="context"
          error="More detail"
        />
      </form>,
    );
    const search = screen.getByRole("searchbox", {
      name: "Search",
    }) as HTMLInputElement;
    expect(search.labels?.length).toBe(1);
    expect(search.getAttribute("aria-describedby")).toContain("context");
    const number = screen.getByRole("spinbutton") as HTMLInputElement;
    expect(screen.getByLabelText("Quantity", { exact: true })).toBe(number);
    expect(number.checkValidity()).toBe(false);
    expect(number.getAttribute("aria-invalid")).toBe("true");
    number.value = "3";
    expect(number.checkValidity()).toBe(true);
    const reason = screen.getByRole("textbox", { name: "Reason" });
    for (const id of reason.getAttribute("aria-describedby")!.split(" "))
      expect(document.getElementById(id)).not.toBeNull();
    expect(new FormData(search.form!).get("q")).toBe("oil");
    expect(new FormData(search.form!).get("reason")).toBe("Review");
  });

  it("should block all dismiss paths while pending and restores focus after unmount", () => {
    const trigger = document.createElement("button");
    document.body.append(trigger);
    trigger.focus();
    const close = vi.fn();
    const { rerender, unmount } = render(
      <Modal
        open
        title="Edit"
        description="Review changes"
        dismissible={false}
        onClose={close}
      >
        <input aria-label="Name" />
      </Modal>,
    );
    const dialog = screen.getByRole("dialog");
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    fireEvent.mouseDown(dialog);
    (
      screen.getByRole("button", { name: "Fechar Edit" }) as HTMLButtonElement
    ).click();
    expect(close).not.toHaveBeenCalled();
    rerender(
      <Modal open title="Edit" onClose={close}>
        <input aria-label="Name" />
      </Modal>,
    );
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(close).toHaveBeenCalledTimes(1);
    unmount();
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });

  it("should keep native form association for local files, validates extension/size and blocks disabled drops", () => {
    const input = createRef<HTMLInputElement>();
    const changed = vi.fn();
    const { rerender } = render(
      <form>
        <FileUpload
          label="XML"
          id="xml"
          inputRef={input}
          accept={[".xml"]}
          maxBytes={10}
          onChange={changed}
        />
      </form>,
    );
    const file = new File(["<a/>"], "invoice.XML", { type: "" });
    fireEvent.change(input.current!, { target: { files: [file] } });
    expect(changed).toHaveBeenLastCalledWith(file);
    expect(input.current?.form).not.toBeNull();
    fireEvent.change(input.current!, {
      target: { files: [new File(["bad"], "bad.txt")] },
    });
    expect(changed).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("alert").textContent).toBe(
      "Formato não aceito. Use XML.",
    );
    fireEvent.change(input.current!, {
      target: { files: [new File(["12345678901"], "big.xml")] },
    });
    expect(changed).toHaveBeenLastCalledWith(null);
    rerender(
      <form>
        <fieldset disabled>
          <FileUpload
            label="XML"
            inputRef={input}
            accept={[".xml"]}
            onChange={changed}
          />
        </fieldset>
      </form>,
    );
    changed.mockClear();
    fireEvent.drop(document.querySelector(".wl-react-upload-drop")!, {
      dataTransfer: { files: [file] },
    });
    expect(changed).not.toHaveBeenCalled();
  });

  it("should show a problem found inside the file without calling it ready", () => {
    const props = {
      label: "Planilha",
      accept: [".xlsx", ".csv"],
      onChange: vi.fn(),
    };
    const { container, rerender } = render(<FileUpload {...props} />);
    const input = container.querySelector("input")!;
    fireEvent.change(input, { target: { files: [new File(["a"], "a.csv")] } });
    expect(screen.getByRole("status").textContent).toBe(
      "a.csv · 1 KB · pronto para envio.",
    );
    rerender(<FileUpload {...props} error="A planilha está vazia." />);
    expect(screen.getByRole("alert").textContent).toBe(
      "A planilha está vazia.",
    );
    expect(screen.getByRole("status").textContent).toBe("a.csv · 1 KB.");
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("should return the focus to the picker after removing the file", () => {
    const { container } = render(
      <FileUpload label="XML" accept={[".xml"]} onChange={vi.fn()} />,
    );
    fireEvent.change(container.querySelector("input")!, {
      target: { files: [new File(["<a/>"], "nota.xml")] },
    });
    const remove = screen.getByRole("button", { name: "Remover arquivo" });
    remove.focus();
    fireEvent.click(remove);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Escolher arquivo" }),
    );
  });

  it("should show a limit below one megabyte in KB", () => {
    const { container } = render(
      <FileUpload
        label="XML"
        accept={[".xml"]}
        maxBytes={500_000}
        onChange={vi.fn()}
      />,
    );
    expect(container.textContent).toContain("XML, até 500 KB.");
    fireEvent.change(container.querySelector("input")!, {
      target: { files: [new File([new Uint8Array(500_001)], "a.xml")] },
    });
    expect(screen.getByRole("alert").textContent).toBe(
      "Arquivo acima de 500 KB.",
    );
  });

  it("should tell which formats are accepted, or what the product asks", () => {
    const props = {
      label: "Planilha",
      accept: [".xlsx", ".csv"],
      onChange: vi.fn(),
    };
    const { container, rerender } = render(<FileUpload {...props} />);
    const send = () =>
      fireEvent.change(container.querySelector("input")!, {
        target: { files: [new File(["a"], "a.xls")] },
      });
    send();
    expect(screen.getByRole("alert").textContent).toBe(
      "Formato não aceito. Use XLSX ou CSV.",
    );
    rerender(<FileUpload {...props} formatMessage="Salve como XLSX." />);
    send();
    expect(screen.getByRole("alert").textContent).toBe("Salve como XLSX.");
  });
});
