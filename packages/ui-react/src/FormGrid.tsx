import type { FieldsetHTMLAttributes } from "react";

export type FormGridProps = FieldsetHTMLAttributes<HTMLFieldSetElement>;

export function FormGrid({
  className = "",
  children,
  ...props
}: FormGridProps) {
  return (
    <fieldset {...props} className={`wl-react-form-grid ${className}`.trim()}>
      {children}
    </fieldset>
  );
}
