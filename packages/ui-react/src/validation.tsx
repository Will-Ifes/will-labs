import type { ReactNode } from "react";

/** Renders a `<span>` when the control is not a native input (e.g. the Select button). */
export function FieldLabel({
  id,
  htmlFor,
  children,
  hidden = false,
  required = false,
}: {
  id?: string;
  htmlFor?: string;
  children: ReactNode;
  hidden?: boolean;
  required?: boolean;
}) {
  if (!htmlFor)
    return (
      <span
        id={id}
        className={`ui-field-label ${hidden ? "ui-visually-hidden" : ""}`}
      >
        {children}
        {required && <span aria-hidden="true"> *</span>}
      </span>
    );
  return (
    <label
      id={id}
      htmlFor={htmlFor}
      className={`ui-field-label ${hidden ? "ui-visually-hidden" : ""}`}
    >
      {children}
      {required && <span aria-hidden="true"> *</span>}
    </label>
  );
}

export function ValidationMessage({
  id,
  error,
  help,
}: {
  id?: string;
  error?: string | undefined;
  help?: string | undefined;
}) {
  if (!error && !help) return null;
  return (
    <small
      id={id}
      className={error ? "ui-error" : "ui-help"}
      role={error ? "alert" : undefined}
    >
      {error || help}
    </small>
  );
}
