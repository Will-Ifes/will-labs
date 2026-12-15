import { useRef, useState } from "react";

export function useOverlayAction() {
  const running = useRef(false);
  const [pending, setPending] = useState<string | null>(null);

  function run(
    key: string,
    action: () => unknown,
    onSuccess: (result: unknown) => void,
    onError?: (error: unknown) => void,
  ) {
    if (running.current) return;
    running.current = true;

    let result: unknown;
    try {
      result = action();
    } catch (error) {
      running.current = false;
      onError?.(error);
      return;
    }

    if (typeof (result as PromiseLike<unknown> | null)?.then !== "function") {
      running.current = false;
      if (result !== false) onSuccess(result);
      return;
    }

    setPending(key);
    void settle(result);

    async function settle(operation: unknown) {
      let value: unknown;
      try {
        value = await operation;
      } catch (error) {
        onError?.(error);
        return;
      } finally {
        running.current = false;
        setPending(null);
      }
      if (value !== false) onSuccess(value);
    }
  }

  return { pending, run, isRunning: () => running.current };
}
