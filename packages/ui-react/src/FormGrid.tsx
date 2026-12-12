import type { FieldsetHTMLAttributes } from "react";

export type FormGridProps = FieldsetHTMLAttributes<HTMLFieldSetElement> & {
  columns?: "responsive" | "single" | "auto";
};

export function FormGrid({
  className = "",
  columns = "responsive",
  children,
  ...props
}: FormGridProps) {
  return (
    <fieldset
      {...props}
      className={`wl-react-form-grid ${className}`.trim()}
      data-columns={columns}
    >
      {children}
    </fieldset>
  );
}
