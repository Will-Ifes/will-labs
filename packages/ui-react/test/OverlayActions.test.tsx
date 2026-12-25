import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { ActionMenu } from "../src/ActionMenu";
import { Drawer, Dropdown, Modal, Popover } from "../src/overlays";

function deferred() {
  let resolve!: (value?: unknown) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<unknown>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);
afterAll(() => vi.unstubAllGlobals());

describe("Overlay actions", () => {
  it("should refuse every native close request while an action is running", async () => {
    for (const Overlay of [Modal, Drawer]) {
      const saving = deferred();
      const onClose = vi.fn();
      render(
        <Overlay
          open
          title="Edit"
          onClose={onClose}
          action={{ label: "Save", onAction: () => saving.promise }}
        >
          Content
        </Overlay>,
      );
      const dialog = screen.getByRole("dialog");
      expect(dialog.getAttribute("closedby")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      expect(dialog.getAttribute("closedby")).toBe("none");
      await act(async () => saving.reject(new Error("refused")));
      expect(dialog.getAttribute("closedby")).toBeNull();
      expect(onClose).not.toHaveBeenCalled();
      cleanup();
    }
  });

  it("should keep cancel visually distinct from the main action in modals and drawers", () => {
    for (const Overlay of [Modal, Drawer]) {
      for (const variant of ["primary", "danger"] as const) {
        render(
          <Overlay
            open
            title="Edit"
            onClose={() => undefined}
            action={{
              label: "Save",
              variant,
              cancelLabel: "Back",
              onAction: () => undefined,
            }}
          >
            Content
          </Overlay>,
        );
        expect(screen.getByRole("button", { name: "Back" }).className).toBe(
          "ui-button ui-button--outline ui-button--medium",
        );
        expect(
          screen.getByRole("button", { name: "Save" }).className,
        ).toContain(`ui-button--${variant}`);
        cleanup();
      }
    }
  });

  it("should keep a form modal pending through rejection and close only after a successful retry", async () => {
    const first = deferred();
    const retry = deferred();
    const close = vi.fn();
    const onError = vi.fn();
    const save = vi
      .fn()
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => retry.promise);
    render(
      <Modal
        open
        title="Edit"
        onClose={close}
        action={{
          label: "Save",
          cancelLabel: "Back",
          onError,
          onSubmit: (event) =>
            save(new FormData(event.currentTarget).get("name")),
        }}
      >
        <input aria-label="Name" name="name" defaultValue="Original" required />
      </Modal>,
    );
    const dialog = screen.getByRole("dialog");
    const button = screen.getByRole("button", { name: "Save" });
    fireEvent.click(button);
    fireEvent.submit(dialog.querySelector("form")!);
    fireEvent.mouseDown(dialog);
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(close).not.toHaveBeenCalled();
    expect(save).toHaveBeenCalledExactlyOnceWith("Original");
    expect(button.getAttribute("aria-busy")).toBe("true");

    const error = Error("Save failed");
    await act(async () => first.reject(error));
    expect(onError).toHaveBeenCalledWith(error);
    expect(button.getAttribute("aria-busy")).toBeNull();
    expect(close).not.toHaveBeenCalled();
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe(
      "Original",
    );

    fireEvent.click(button);
    await act(async () => retry.resolve());
    expect(button.getAttribute("aria-busy")).toBeNull();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("should keep a drawer open on a successful action when configured", async () => {
    const work = deferred();
    const close = vi.fn();
    render(
      <Drawer
        open
        title="Files"
        onClose={close}
        action={{
          label: "Upload",
          onAction: () => work.promise,
          closeOnSuccess: false,
        }}
      >
        Content
      </Drawer>,
    );
    const dialog = screen.getByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: "Upload" }));
    expect(dialog.getAttribute("aria-busy")).toBe("true");
    await act(async () => work.resolve());
    expect(dialog.getAttribute("aria-busy")).toBeNull();
    expect(close).not.toHaveBeenCalled();
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("should keep a dropdown open until success and ignore repeated selection while waiting", async () => {
    const first = deferred();
    const retry = deferred();
    const select = vi
      .fn()
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => retry.promise);
    render(
      <Dropdown
        label="Options"
        items={[{ id: "save", label: "Save" }]}
        onSelect={select}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Options" });
    fireEvent.click(trigger);
    const action = screen.getByRole("menuitem", { name: "Save" });
    fireEvent.click(action);
    fireEvent.click(action);
    fireEvent.keyDown(action, { key: "Escape" });
    expect(select).toHaveBeenCalledTimes(1);
    expect(action.getAttribute("aria-busy")).toBe("true");
    await act(async () => first.resolve(false));
    expect(action.getAttribute("aria-busy")).toBeNull();
    fireEvent.click(action);
    await act(async () => retry.resolve());
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("should block closing a popover during its action and keep it open on failure", async () => {
    const work = deferred();
    const close = vi.fn();
    render(
      <Popover
        title="Details"
        trigger="View"
        action="Apply"
        onAction={() => work.promise}
        onClose={close}
      >
        Content
      </Popover>,
    );
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const button = screen.getByRole("button", { name: "Apply" });
    fireEvent.click(button);
    fireEvent.click(screen.getByRole("button", { name: "Fechar Details" }));
    fireEvent.keyDown(button, { key: "Escape" });
    expect(close).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-busy")).toBe("true");
    await act(async () => work.reject(Error("Apply failed")));
    expect(button.getAttribute("aria-busy")).toBeNull();
    expect(close).not.toHaveBeenCalled();
  });

  it("should honor the action menu close policy and keep synchronous navigation compatible", async () => {
    const work = deferred();
    render(
      <ActionMenu
        label="Account"
        items={[
          {
            id: "apply",
            label: "Apply",
            onSelect: () => work.promise,
            closeOnSuccess: false,
          },
          { id: "view", label: "View", onSelect: () => undefined },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Account" }));
    const apply = screen.getByRole("menuitem", { name: "Apply" });
    fireEvent.click(apply);
    await act(async () => work.resolve());
    expect(apply.getAttribute("aria-busy")).toBeNull();
    fireEvent.click(screen.getByRole("menuitem", { name: "View" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
