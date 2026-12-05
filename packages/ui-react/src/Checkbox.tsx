import { forwardRef, useId, type InputHTMLAttributes } from "react";
export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "children"
> & { label: string; help?: string; error?: string };
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox({ label, help, error, id, className = "", ...props }, ref) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const describedBy =
      [
        props["aria-describedby"],
        help ? `${fieldId}-help` : null,
        error ? `${fieldId}-error` : null,
      ]
        .filter(Boolean)
        .join(" ") || undefined;
    return (
      <div className={`wl-react-checkbox ${className}`}>
        <label htmlFor={fieldId}>
          <input
            {...props}
            ref={ref}
            id={fieldId}
            type="checkbox"
            aria-invalid={error ? true : props["aria-invalid"]}
            aria-describedby={describedBy}
          />
          <span>{label}</span>
        </label>
        {help && <small id={`${fieldId}-help`}>{help}</small>}
        {error && (
          <small className="ui-error" id={`${fieldId}-error`} role="alert">
            {error}
          </small>
        )}
      </div>
    );
  },
);
